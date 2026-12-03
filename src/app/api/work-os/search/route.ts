import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import { getWorkforceUser, isWorkforceMember } from "@/lib/workforce";

interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
  source: string;
  displayUrl: string;
}

interface CachedSearchPayload {
  query: string;
  engine: string;
  aiOverview: string;
  results: SearchResultItem[];
  relatedQueries: string[];
  expiresAt: number;
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const searchCache = new Map<string, CachedSearchPayload>();
const modelCooldownUntil = new Map<string, number>();

function getCached(key: string): CachedSearchPayload | null {
  const hit = searchCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    searchCache.delete(key);
    return null;
  }
  return hit;
}

function setCached(key: string, payload: Omit<CachedSearchPayload, "expiresAt">) {
  if (!payload.aiOverview && payload.results.length === 0) return;
  if (searchCache.size >= 100) {
    const firstKey = searchCache.keys().next().value;
    if (firstKey) searchCache.delete(firstKey);
  }
  searchCache.set(key, { ...payload, expiresAt: Date.now() + 10 * 60 * 1000 });
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .trim();
}

async function runGeminiGoogleSearch(query: string): Promise<{
  aiOverview: string;
  results: SearchResultItem[];
  relatedQueries: string[];
} | null> {
  if (!process.env.GEMINI_API_KEY) return null;

  const geminiModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite"];

  for (const modelName of geminiModels) {
    const cooldown = modelCooldownUntil.get(modelName) || 0;
    if (Date.now() < cooldown) continue;

    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        tools: [{ googleSearch: {} } as any],
      });

      const result = await model.generateContent(
        `User is searching from India on Google for: "${query}". Provide a clear, accurate Google AI Overview answer with verified live web sources.`
      );
      const response = result.response as any;
      const candidate = response?.candidates?.[0];
      const grounding = candidate?.groundingMetadata;
      const aiOverview = response?.text?.() || "";

      const chunks: any[] = grounding?.groundingChunks || [];
      const supports: any[] = grounding?.groundingSupports || [];
      const relatedQueries: string[] = grounding?.webSearchQueries || [];

      const snippetByChunk = new Map<number, string[]>();
      for (const sup of supports) {
        const segText = sup?.segment?.text?.trim();
        const indices: number[] =
          sup?.groundingChunkIndices || sup?.groundingChunckIndices || [];
        if (!segText) continue;
        for (const idx of indices) {
          const list = snippetByChunk.get(idx) || [];
          if (list.length < 2) list.push(segText);
          snippetByChunk.set(idx, list);
        }
      }

      const seenUrls = new Set<string>();
      const results: SearchResultItem[] = [];

      chunks.forEach((chunk, idx) => {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (!uri || seenUrls.has(uri)) return;
        seenUrls.add(uri);

        let displayUrl = title || uri;
        try {
          const parsed = new URL(uri);
          if (!parsed.hostname.includes("vertexaisearch.cloud.google.com")) {
            displayUrl = `${parsed.hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`;
          }
        } catch {
          // keep title
        }

        const matchedSnippets = snippetByChunk.get(idx);
        results.push({
          title: title || displayUrl,
          url: uri,
          snippet:
            matchedSnippets && matchedSnippets.length > 0
              ? matchedSnippets.join(" ")
              : `Web result from ${title || displayUrl}.`,
          source: "Google Search",
          displayUrl,
        });
      });

      if (aiOverview || results.length > 0) {
        return { aiOverview, results, relatedQueries };
      }
    } catch (err: any) {
      if (err?.status === 429) {
        modelCooldownUntil.set(modelName, Date.now() + 60_000);
      }
    }
  }

  return null;
}

async function runBingRssSearch(query: string): Promise<SearchResultItem[]> {
  try {
    const res = await fetch(
      `https://www.bing.com/search?q=${encodeURIComponent(query)}&format=rss&cc=IN&setlang=en`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; WeboryWorkOS/1.0)",
        },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    const parsed: SearchResultItem[] = [];

    for (const itemXml of items.slice(0, 8)) {
      const titleMatch = itemXml.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/);
      const descMatch = itemXml.match(/<description>([\s\S]*?)<\/description>/);

      const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : "";
      const url = linkMatch ? decodeXmlEntities(linkMatch[1]) : "";
      const snippet = descMatch ? decodeXmlEntities(descMatch[1]) : "";

      if (!title || !url || !url.startsWith("http")) continue;
      let displayUrl = url;
      try {
        const u = new URL(url);
        displayUrl = `${u.hostname}${u.pathname === "/" ? "" : u.pathname}`;
      } catch {
        // keep url
      }

      parsed.push({
        title,
        url,
        snippet: snippet || title,
        source: "Web Search",
        displayUrl,
      });
    }

    return parsed;
  } catch {
    return [];
  }
}

async function runGroqSearchFallback(
  query: string,
  webContext: SearchResultItem[]
): Promise<{
  aiOverview: string;
  suggestedResults: SearchResultItem[];
  relatedQueries: string[];
}> {
  if (!groq) return { aiOverview: "", suggestedResults: [], relatedQueries: [] };

  const groqModels = [
    process.env.GROQ_MODEL,
    "openai/gpt-oss-120b",
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
  ].filter(Boolean) as string[];

  const contextLines = webContext
    .slice(0, 6)
    .map((r, i) => `${i + 1}. ${r.title} (${r.url}): ${r.snippet}`)
    .join("\n");

  for (const modelName of groqModels) {
    try {
      const completion = await groq.chat.completions.create({
        model: modelName,
        temperature: 0.2,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are a Google Search engine assistant for Indian & global workforce users (e.g., "pw" means Physics Wallah pw.live in India unless context differs). Return ONLY valid JSON with keys: "aiOverview" (concise helpful markdown summary), "results" (array of up to 5 well-known official websites with {title, url, snippet}), and "relatedQueries" (array of 3 short follow-up search strings). Use only real, well-known official URLs if webContext is empty.',
          },
          {
            role: "user",
            content: `Search query: "${query}"\n${
              contextLines ? `Live web snippets:\n${contextLines}` : "No live snippets available."
            }`,
          },
        ],
      });

      const raw = completion.choices?.[0]?.message?.content || "";
      const json = JSON.parse(raw);
      const suggestedResults: SearchResultItem[] = Array.isArray(json.results)
        ? json.results
            .filter((r: any) => r?.title && r?.url && String(r.url).startsWith("http"))
            .map((r: any) => {
              let displayUrl = String(r.url);
              try {
                const u = new URL(displayUrl);
                displayUrl = `${u.hostname}${u.pathname === "/" ? "" : u.pathname}`;
              } catch {
                // keep
              }
              return {
                title: String(r.title),
                url: String(r.url),
                snippet: String(r.snippet || ""),
                source: "Google-Style Index",
                displayUrl,
              };
            })
        : [];

      return {
        aiOverview: String(json.aiOverview || "").trim(),
        suggestedResults,
        relatedQueries: Array.isArray(json.relatedQueries)
          ? json.relatedQueries.map((q: any) => String(q)).slice(0, 4)
          : [],
      };
    } catch {
      // try next groq model
    }
  }

  return { aiOverview: "", suggestedResults: [], relatedQueries: [] };
}

async function runFilteredDevSearch(q: string, filter: string): Promise<SearchResultItem[]> {
  const encoded = encodeURIComponent(q);
  const results: SearchResultItem[] = [];
  const tasks: Promise<void>[] = [];

  if (filter === "wiki") {
    tasks.push(
      fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encoded}&format=json&utf8=1&srlimit=6`,
        { signal: AbortSignal.timeout(4500) }
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          for (const item of data?.query?.search || []) {
            const cleanSnippet = String(item.snippet || "").replace(/<[^>]+>/g, "");
            const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(
              String(item.title).replace(/ /g, "_")
            )}`;
            results.push({
              title: item.title,
              url: pageUrl,
              snippet: cleanSnippet,
              source: "Wikipedia",
              displayUrl: pageUrl,
            });
          }
        })
        .catch(() => {})
    );
  }

  if (filter === "docs") {
    tasks.push(
      fetch(`https://developer.mozilla.org/api/v1/search?q=${encoded}&size=6`, {
        signal: AbortSignal.timeout(4500),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          for (const doc of data?.documents || []) {
            const fullUrl = `https://developer.mozilla.org${doc.mdn_url}`;
            results.push({
              title: doc.title,
              url: fullUrl,
              snippet: doc.summary || "",
              source: "MDN Docs",
              displayUrl: fullUrl,
            });
          }
        })
        .catch(() => {})
    );
  }

  if (filter === "code") {
    tasks.push(
      fetch(
        `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encoded}&site=stackoverflow&pagesize=6`,
        { signal: AbortSignal.timeout(4500) }
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          for (const item of data?.items || []) {
            results.push({
              title: item.title,
              url: item.link,
              snippet: `Answers: ${item.answer_count} • Score: ${item.score} • Tags: ${(
                item.tags || []
              ).join(", ")}`,
              source: "StackOverflow",
              displayUrl: item.link,
            });
          }
        })
        .catch(() => {})
    );
  }

  if (filter === "github") {
    tasks.push(
      fetch(
        `https://api.github.com/search/repositories?q=${encoded}&sort=stars&order=desc&per_page=6`,
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(4500),
        }
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          for (const repo of data?.items || []) {
            results.push({
              title: repo.full_name,
              url: repo.html_url,
              snippet: `${repo.description || "GitHub repository"} • ★ ${
                repo.stargazers_count || 0
              }`,
              source: "GitHub",
              displayUrl: repo.html_url,
            });
          }
        })
        .catch(() => {})
    );
  }

  await Promise.all(tasks);
  return results;
}

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const filter = searchParams.get("filter") || "all";

    if (!q) {
      return NextResponse.json({ aiOverview: "", results: [], relatedQueries: [] });
    }

    const cacheKey = `${filter}:${q.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    if (filter !== "all") {
      const devResults = await runFilteredDevSearch(q, filter);
      const payload = {
        query: q,
        engine: filter,
        aiOverview: "",
        results: devResults,
        relatedQueries: [],
      };
      setCached(cacheKey, payload);
      return NextResponse.json(payload);
    }

    // 1. Try Gemini Google Search Grounding across multiple models
    const googleGrounded = await runGeminiGoogleSearch(q);
    if (googleGrounded && (googleGrounded.results.length > 0 || googleGrounded.aiOverview)) {
      const payload = {
        query: q,
        engine: "google_grounding",
        aiOverview: googleGrounded.aiOverview,
        results: googleGrounded.results,
        relatedQueries: googleGrounded.relatedQueries,
      };
      setCached(cacheKey, payload);
      return NextResponse.json(payload);
    }

    // 2. Real Web Search via Bing RSS (India localized) + Groq AI Overview
    const bingResults = await runBingRssSearch(q);
    const groqSynth = await runGroqSearchFallback(q, bingResults);
    const mergedResults = bingResults.length > 0 ? bingResults : groqSynth.suggestedResults;

    const payload = {
      query: q,
      engine: bingResults.length > 0 ? "web_rss_groq" : "groq_index",
      aiOverview: groqSynth.aiOverview,
      results: mergedResults,
      relatedQueries: groqSynth.relatedQueries,
    };

    setCached(cacheKey, payload);
    return NextResponse.json(payload);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Search failed" }, { status: 500 });
  }
}
