export interface PublicSettings {
  careerApplicationsEnabled?: boolean;
  mentorshipEnabled?: boolean;
  examsEnabled?: boolean;
  announcementBar?: { enabled: boolean; text: string };
  promoPopups?: Array<{
    id: string;
    pagePath: string;
    imageUrl: string;
    linkUrl: string;
    enabled: boolean;
  }>;
  role2FARequirements?: Record<string, boolean>;
}

let cachedSettings: PublicSettings | null = null;
let cacheTimestamp = 0;
let inflightPromise: Promise<PublicSettings | null> | null = null;

const SETTINGS_CACHE_TTL_MS = 60 * 1000; // 1 minute

export async function getPublicSettings(): Promise<PublicSettings | null> {
  const now = Date.now();
  if (cachedSettings && now - cacheTimestamp < SETTINGS_CACHE_TTL_MS) {
    return cachedSettings;
  }

  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = fetch("/api/settings")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data) {
        cachedSettings = data;
        cacheTimestamp = Date.now();
      }
      return data;
    })
    .catch((err) => {
      console.error("Failed to fetch settings", err);
      return null;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}
