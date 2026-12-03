import User from "@/models/User";

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreEmailCandidate(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  candidate: any,
  cleanEmail: string,
  lowercaseEmail: string,
): number {
  let score = 0;
  if (candidate.email === cleanEmail) score += 1000;
  if (candidate.email === lowercaseEmail) score += 500;
  if (candidate.workProfile?.isWorkOSActive) score += 100;
  if (candidate.role && candidate.role !== "student") score += 50;
  if (typeof candidate.password === "string" && candidate.password.startsWith("$2")) {
    score += 10;
  }
  return score;
}

/**
 * Finds all user accounts matching an email case-insensitively and ranks them
 * so an exact-case / lowercase / active-workforce account is checked first.
 */
export async function findEmailCandidates(rawEmail: string, includePassword = false) {
  const cleanEmail = String(rawEmail || "").trim();
  if (!cleanEmail) return [];

  const lowercaseEmail = cleanEmail.toLowerCase();
  const query = User.find({
    email: { $regex: new RegExp(`^${escapeRegex(cleanEmail)}$`, "i") },
  }).limit(10);

  if (includePassword) {
    query.select("+password");
  }

  const candidates = await query;
  candidates.sort((a, b) => {
    const diff =
      scoreEmailCandidate(b, cleanEmail, lowercaseEmail) -
      scoreEmailCandidate(a, cleanEmail, lowercaseEmail);
    if (diff !== 0) return diff;
    const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    return bTime - aTime;
  });

  return candidates;
}

export async function pickPrimaryEmailUser(rawEmail: string) {
  const candidates = await findEmailCandidates(rawEmail, false);
  return candidates[0] || null;
}
