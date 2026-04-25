/**
 * Tunable policy knobs. SEVP/ICE publish OPT filing windows; confirm with DSO and your I-20.
 * @see https://studyinthestates.dhs.gov (OPT overview)
 */
export const GRACE_DAYS = 60;
export const OPT_EARLIEST_BEFORE_END_DAYS = 90;
/** Suggested "apply by" to allow ~3–5+ months of USCIS processing before program end. */
export const PLANNING_BUFFER_DAYS = 120;
/** Earliest to file STEM extension: often stated as up to 90 days before current EAD end. */
export const STEM_EARLIEST_BEFORE_EAD_DAYS = 90;
/** Suggested STEM filing buffer before EAD end (not a legal deadline; planning only). */
export const STEM_SUGGESTED_BUFFER_DAYS = 30;
