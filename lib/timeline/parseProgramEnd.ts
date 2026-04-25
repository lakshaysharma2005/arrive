const MONTH_MAP: Record<string, number> = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11,
};

/**
 * Parse `graduationDate` as printed in onboarding, e.g. "May 2026".
 * Returns **end of that calendar month** 23:59:59.999 UTC to avoid local TZ drift on calendar math.
 */
export function parseProgramEnd(graduationDate: string): Date | null {
  const trimmed = graduationDate.trim();
  const match = /^(\S+)\s+(\d{4})$/.exec(trimmed);
  if (!match) return null;
  const monthName = match[1] ?? "";
  const y = parseInt(match[2] ?? "", 10);
  const m = MONTH_MAP[monthName];
  if (m === undefined || Number.isNaN(y)) return null;

  const dayBeforeNextMonth = new Date(Date.UTC(y, m + 1, 0, 23, 59, 59, 999));
  return dayBeforeNextMonth;
}
