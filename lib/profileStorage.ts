import type { OptMeta, UserProfile } from "@/types";

export const PROFILE_KEY = "arrive_user_profile";
export const OPT_META_KEY = "arrive_opt_meta";

export function loadUserProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function loadOptMeta(): OptMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(OPT_META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OptMeta;
  } catch {
    return null;
  }
}

export function saveOptMeta(meta: OptMeta): void {
  localStorage.setItem(OPT_META_KEY, JSON.stringify(meta));
}

export function clearOptMeta(): void {
  localStorage.removeItem(OPT_META_KEY);
}
