export type Intent =
  | "cpt"
  | "opt"
  | "stem_opt"
  | "travel"
  | "taxes"
  | "health"
  | "banking"
  | "sim"
  | "scholarships"
  | "housing"
  | "general";

export type ExpenseCategory =
  | "Housing"
  | "Food"
  | "Transport"
  | "Health / SHIP"
  | "SEVIS / I-901"
  | "Tuition & fees"
  | "Visa / travel"
  | "Phone / bank fees"
  | "Remittance"
  | "Other";

/** `date` and `usdAsOf` = ISO `YYYY-MM-DD` where possible. */
export interface Expense {
  id: string;
  label: string;
  amountOriginal: number;
  currencyCode: string;
  amountUsd: number;
  /** When the USD amount was last computed; Frankfurter `date` or conversion time. */
  usdAsOf: string;
  category: ExpenseCategory;
  date: string;
  notes?: string;
}

export interface UserProfile {
  name: string;
  university: "umd";
  visaType: "F-1" | "J-1" | "Other";
  major: string;
  graduationDate: string;
  degree: "Bachelor" | "Master" | "PhD";
}

/** Local-only OPT metadata (not in UserProfile). `optEadEnd` = post-completion EAD end date, ISO `YYYY-MM-DD`. */
export interface OptMeta {
  optEadEnd: string;
}

/**
 * A deadline or planning date on the intl. student timeline.
 * In memory use `Date`; if serializing, use `targetDate.toISOString()`.
 */
export type MilestoneKind =
  | "filing_opens"
  | "filing_closes"
  | "planning_buffer"
  | "program_end"
  | "stem_earliest"
  | "stem_suggested"
  | "opt_ead_expires";

export interface TimelineMilestone {
  id: string;
  title: string;
  description: string;
  kind: MilestoneKind;
  targetDate: Date;
  /** e.g. rule citation or "estimate" disclaimer */
  sourceNote?: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  /** UMD URL if scraped */
  source?: string;
  timestamp: Date;
}

/** UI helper for scraped link cards (not the same shape as `Message.source`). */
export interface SourceRef {
  id: string;
  title: string;
  url: string;
  snippet?: string;
}
