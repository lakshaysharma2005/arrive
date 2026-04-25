import type { TimelineMilestone } from "@/types";
import { parseProgramEnd } from "./parseProgramEnd";
import {
  GRACE_DAYS,
  OPT_EARLIEST_BEFORE_END_DAYS,
  PLANNING_BUFFER_DAYS,
  STEM_EARLIEST_BEFORE_EAD_DAYS,
  STEM_SUGGESTED_BUFFER_DAYS,
} from "./constants";

function addDaysUTC(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 86_400_000);
}

/**
 * F-1 post-completion OPT + optional STEM (when `optEadEnd` provided).
 * Dates are **planning tools**; confirm I-20 program end and with ISSO.
 */
export function buildOptMilestones(
  graduationDate: string,
  opts: { optEadEnd?: Date } = {}
): { programEnd: Date; milestones: TimelineMilestone[] } {
  const programEnd = parseProgramEnd(graduationDate);
  if (!programEnd) {
    return { programEnd: new Date(0), milestones: [] };
  }

  const m: TimelineMilestone[] = [];

  m.push({
    id: "opt_planning_buffer",
    kind: "planning_buffer",
    title: "Suggested: apply for OPT by (processing time)",
    description:
      "USCIS EAD processing often takes about 3–5 months. This is a planning date so you are not last-minute. It is not a government deadline on its own.",
    targetDate: addDaysUTC(programEnd, -PLANNING_BUFFER_DAYS),
    sourceNote: "Based on typical processing times; your case may vary.",
  });

  m.push({
    id: "opt_earliest_filing",
    kind: "filing_opens",
    title: "Earliest day you can file post‑completion OPT (I‑765 received)",
    description:
      "SEVP/ICE rules allow a post‑completion OPT application to be received by USCIS as early as 90 days before the program end date on your I‑20.",
    targetDate: addDaysUTC(programEnd, -OPT_EARLIEST_BEFORE_END_DAYS),
    sourceNote: "Confirm your I‑20 program end with your DSO before filing.",
  });

  m.push({
    id: "program_end",
    kind: "program_end",
    title: "Assumed program end (from your expected graduation month)",
    description:
      "IntlPath treats your graduation month as ending on the last day of that month. Your actual program end on the I‑20 may differ.",
    targetDate: programEnd,
  });

  m.push({
    id: "opt_latest_filing",
    kind: "filing_closes",
    title: "Regulatory: last day for USCIS to receive your post‑completion OPT application",
    description:
      "DHS/SEVP typically allows your OPT application to be received no later than 60 days after the program end date, while you maintain F‑1 status. Verify current rules and your grace period on your I‑20.",
    targetDate: addDaysUTC(programEnd, GRACE_DAYS),
    sourceNote: "The 60‑day mark is a common filing boundary for post‑completion OPT; always confirm on official SEVP / USCIS guidance and with your DSO.",
  });

  const ead = opts.optEadEnd;
  if (ead && !Number.isNaN(ead.getTime())) {
    m.push({
      id: "stem_earliest",
      kind: "stem_earliest",
      title: "STEM OPT extension: earliest I‑765 filing (about 90 days before EAD end)",
      description:
        "USCIS allows a STEM extension request to be filed up to 90 days before your current EAD end date, while you are in valid post‑completion OPT (typical rule).",
      targetDate: addDaysUTC(ead, -STEM_EARLIEST_BEFORE_EAD_DAYS),
    });

    m.push({
      id: "stem_suggested",
      kind: "stem_suggested",
      title: "STEM OPT: suggested file‑by (planning buffer before EAD expires)",
      description:
        "A planning date so your timely‑filed extension is in process before the prior EAD ends. **Not a substitute** for the regulatory windows above.",
      targetDate: addDaysUTC(ead, -STEM_SUGGESTED_BUFFER_DAYS),
    });

    m.push({
      id: "opt_ead_expires",
      kind: "opt_ead_expires",
      title: "Current post‑completion EAD end (from your input)",
      description: "If you are filing STEM, coordinate with DSO and USCis rules so you remain in status before and after this date.",
      targetDate: ead,
    });
  }

  m.sort((a, b) => a.targetDate.getTime() - b.targetDate.getTime());

  return { programEnd, milestones: m };
}
