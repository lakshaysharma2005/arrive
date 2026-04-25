import type { Intent } from "@/types";

/**
 * ISSO / campus sources keyed by student-life intent.
 * `sim` and `general` are not listed in your URL spec; they point to ISSO life hub and home.
 */
export const UMD_SOURCES: Record<Intent, string> = {
  cpt: "https://isso.umd.edu/work/cpt",
  opt: "https://isso.umd.edu/work/opt",
  stem_opt: "https://isso.umd.edu/work/stem-opt-extension",
  travel: "https://isso.umd.edu/travel",
  taxes: "https://isso.umd.edu/life/taxes",
  health: "https://health.umd.edu/ship",
  banking: "https://isso.umd.edu/life/banking-and-finances",
  housing: "https://isso.umd.edu/life/housing",
  scholarships: "https://isso.umd.edu/life/scholarships",
  sim: "https://isso.umd.edu/life",
  general: "https://isso.umd.edu/",
};

/** Natural-language triggers → intent detection (case-insensitive matching at call site). */
export const INTENT_KEYWORDS: Record<Intent, readonly string[]> = {
  cpt: [
    "cpt",
    "curricular practical training",
    "curricular training",
    "internship authorization",
    "cpt authorization",
  ],
  opt: [
    "opt",
    "optional practical training",
    "post-completion opt",
    "pre-completion opt",
    "ead",
    "employment authorization document",
  ],
  stem_opt: [
    "stem opt",
    "stem extension",
    "stem-opt",
    "24 month",
    "24-month",
    "stem ead",
  ],
  travel: [
    "travel",
    "re-entry",
    "reentry",
    "visa stamp",
    "f-1 travel",
    "j-1 travel",
    "travel signature",
    "i-20 travel",
  ],
  taxes: [
    "tax",
    "taxes",
    "itin",
    "irs",
    "sprintax",
    "glacier",
    "tax treaty",
    "1040",
    "w-2",
  ],
  health: [
    "health insurance",
    "ship",
    "student health",
    "immunization",
    "wellness",
    "medical",
    "urgent care",
  ],
  banking: [
    "bank",
    "banking",
    "checking account",
    "ssn",
    "social security",
    "wire transfer",
    "finances",
    "debit card",
  ],
  sim: [
    "sim card",
    "sim",
    "phone plan",
    "mobile carrier",
    "cell phone",
    "prepaid",
    "verizon",
    "att",
    "t-mobile",
  ],
  scholarships: [
    "scholarship",
    "scholarships",
    "funding",
    "fellowship",
    "assistantship",
    "financial aid",
    "merit award",
  ],
  housing: [
    "housing",
    "lease",
    "apartment",
    "dorm",
    "residence hall",
    "roommate",
    "off-campus housing",
  ],
  general: [
    "isso",
    "international student",
    "orientation",
    "check-in",
    "immigration status",
    "i-20",
    "ds-2019",
  ],
};

export const INTENT_ORDER: readonly Intent[] = [
  "cpt",
  "opt",
  "stem_opt",
  "travel",
  "taxes",
  "health",
  "banking",
  "sim",
  "scholarships",
  "housing",
  "general",
] as const;

/**
 * Keyword intent detection order: `stem_opt` before `opt` so phrases like
 * "stem opt" classify as STEM OPT, not generic OPT.
 */
export const INTENT_DETECTION_ORDER: readonly Intent[] = [
  "cpt",
  "stem_opt",
  "opt",
  "travel",
  "taxes",
  "health",
  "banking",
  "sim",
  "scholarships",
  "housing",
  "general",
] as const;

/** Match the last user message text against `INTENT_KEYWORDS` (longest keyword per intent first). */
export function detectIntent(text: string): Intent | null {
  const haystack = text.toLowerCase();
  for (const intent of INTENT_DETECTION_ORDER) {
    const keywords = [...INTENT_KEYWORDS[intent]].sort(
      (a, b) => b.length - a.length
    );
    for (const kw of keywords) {
      if (haystack.includes(kw.toLowerCase())) return intent;
    }
  }
  return null;
}

/** Normalize `value` (trim + lowercase) and return a valid `Intent`, or `null`. */
export function parseIntent(value: string): Intent | null {
  const k = value.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(UMD_SOURCES, k)) {
    return k as Intent;
  }
  return null;
}

/** Legacy campus-site URLs (dining, shuttle, etc.). */
export const UMD_URLS = {
  dining: "https://dining.umd.edu/",
  shuttle: "https://shuttle.umd.edu/",
  dot: "https://transportation.umd.edu/",
  registrar: "https://registrar.umd.edu/",
  calendar: "https://calendar.umd.edu/",
  testudo: "https://testudo.umd.edu/",
  health: "https://health.umd.edu/",
  reslife: "https://reslife.umd.edu/",
} as const;

export type UmdIntent = keyof typeof UMD_URLS;

/** Map natural-language intents to legacy campus scrape keys. */
export const INTENT_TO_URL: Record<string, keyof typeof UMD_URLS> = {
  meal: "dining",
  dining: "dining",
  food: "dining",
  shuttle: "shuttle",
  bus: "shuttle",
  transit: "dot",
  parking: "dot",
  transportation: "dot",
  registrar: "registrar",
  classes: "registrar",
  schedule: "registrar",
  calendar: "calendar",
  events: "calendar",
  testudo: "testudo",
  grades: "testudo",
  health: "health",
  wellness: "health",
  housing: "reslife",
  dorm: "reslife",
};

export function resolveLegacyCampusIntentUrl(intent: string): string | null {
  const key = intent.trim().toLowerCase();
  const mapped = INTENT_TO_URL[key];
  if (mapped) return UMD_URLS[mapped];
  if (key in UMD_URLS) return UMD_URLS[key as UmdIntent];
  return null;
}
