"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

import type { UserProfile } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HUB_PATH } from "@/lib/routes";
import { PROFILE_KEY } from "@/lib/profileStorage";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** May 2025 through December 2027, every month. */
const GRADUATION_OPTIONS: string[] = (() => {
  const opts: string[] = [];
  let year = 2025;
  let month = 4; // May (0-indexed)
  for (;;) {
    opts.push(`${MONTH_NAMES[month]} ${year}`);
    if (year === 2027 && month === 11) break;
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return opts;
})();

const DEGREE_LABELS: Record<UserProfile["degree"], string> = {
  Bachelor: "Bachelor's",
  Master: "Master's",
  PhD: "PhD",
};

const DEGREE_OPTIONS = (
  Object.entries(DEGREE_LABELS) as [UserProfile["degree"], string][]
).map(([value, label]) => ({ value, label }));

function readProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

function initialGraduation(saved: string | undefined): string {
  if (saved && GRADUATION_OPTIONS.includes(saved)) return saved;
  return GRADUATION_OPTIONS[0] ?? "May 2025";
}

const inputClassName =
  "border-slate-200 focus-visible:border-[#E03A3E] focus-visible:ring-[#E03A3E]";

const selectClassName =
  "flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E03A3E] focus-visible:ring-offset-0";

export function OnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState(() => readProfile()?.name ?? "");
  const [visaType, setVisaType] = useState<UserProfile["visaType"]>(
    () => readProfile()?.visaType ?? "F-1"
  );
  const [major, setMajor] = useState(() => readProfile()?.major ?? "");
  const [degree, setDegree] = useState<UserProfile["degree"]>(
    () => readProfile()?.degree ?? "Bachelor"
  );
  const [graduationDate, setGraduationDate] = useState(() =>
    initialGraduation(readProfile()?.graduationDate)
  );
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }
    if (!major.trim()) {
      setError("Please enter your major.");
      return;
    }

    const profile: UserProfile = {
      name: trimmedName,
      university: "umd",
      visaType,
      major: major.trim(),
      graduationDate,
      degree,
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && anon) {
      const supabase = createClient(url, anon);
      void supabase.auth.getSession();
    }

    router.push(HUB_PATH);
  }

  return (
    <div className="flex w-full justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xl shadow-slate-200/60">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Welcome to{" "}
            <span className="text-[#E03A3E]">IntlPath</span>
          </h1>
          <p className="mt-2 text-sm text-slate-600 md:text-base">
            Your AI advisor for life at UMD
          </p>
        </header>

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-slate-700">
              Name
            </Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Alex Terp"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="visaType" className="text-slate-700">
              Visa Type
            </Label>
            <select
              id="visaType"
              name="visaType"
              className={selectClassName}
              value={visaType}
              onChange={(e) =>
                setVisaType(e.target.value as UserProfile["visaType"])
              }
            >
              <option value="F-1">F-1</option>
              <option value="J-1">J-1</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="major" className="text-slate-700">
              Major
            </Label>
            <Input
              id="major"
              name="major"
              placeholder="Computer Science"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="degree" className="text-slate-700">
              Degree
            </Label>
            <select
              id="degree"
              name="degree"
              className={selectClassName}
              value={degree}
              onChange={(e) =>
                setDegree(e.target.value as UserProfile["degree"])
              }
            >
              {DEGREE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="graduationDate" className="text-slate-700">
              Expected Graduation
            </Label>
            <select
              id="graduationDate"
              name="graduationDate"
              className={selectClassName}
              value={graduationDate}
              onChange={(e) => setGraduationDate(e.target.value)}
            >
              {GRADUATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p
              className="text-sm font-medium text-[#E03A3E]"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-2 w-full rounded-lg bg-[#E03A3E] px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E03A3E] focus-visible:ring-offset-2"
          >
            Get Started →
          </button>
        </form>
      </div>
    </div>
  );
}
