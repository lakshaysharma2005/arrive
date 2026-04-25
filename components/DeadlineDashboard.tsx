"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type { TimelineMilestone, UserProfile } from "@/types";
import { UMD_SOURCES } from "@/lib/constants";
import { buildOptMilestones, parseProgramEnd } from "@/lib/timeline";
import {
  clearOptMeta,
  loadOptMeta,
  loadUserProfile,
  saveOptMeta,
} from "@/lib/profileStorage";

function parseEadInput(iso: string): Date | null {
  const t = iso.trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return null;
  const y = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12) return null;
  const d = new Date(Date.UTC(y, month - 1, day, 23, 59, 59, 999));
  if (
    d.getUTCFullYear() !== y ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

/** Local “today” vs. milestone calendar day (Y/M/D from stored UTC, shown as local date). */
function daysFromTodayCal(target: Date, now: Date) {
  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const t1 = new Date(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate()
  );
  return Math.round((t1.getTime() - t0.getTime()) / 86_400_000);
}

/** Show the calendar day stored in UTC (matches parseProgramEnd / EAD). */
function formatDate(d: Date) {
  return new Date(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate()
  ).toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function MilestoneCard({ m, now }: { m: TimelineMilestone; now: Date }) {
  const days = daysFromTodayCal(m.targetDate, now);
  const isPast = days < 0;
  const isToday = days === 0;

  return (
    <article
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{m.title}</h3>
        <span
          className={[
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
            isPast
              ? "bg-slate-200 text-slate-600"
              : isToday
                ? "bg-[#E03A3E] text-white"
                : "bg-amber-100 text-amber-900",
          ].join(" ")}
        >
          {isPast
            ? `${Math.abs(days)}d ago`
            : isToday
              ? "Today"
              : `${days}d left`}
        </span>
      </div>
      <p className="text-xs font-medium text-[#E03A3E]">
        {formatDate(m.targetDate)}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {m.description}
      </p>
      {m.sourceNote ? (
        <p className="mt-2 text-xs text-slate-500">{m.sourceNote}</p>
      ) : null}
    </article>
  );
}

export function DeadlineDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [eadValue, setEadValue] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProfile(loadUserProfile());
    const meta = loadOptMeta();
    if (meta?.optEadEnd) setEadValue(meta.optEadEnd);
    setHydrated(true);
  }, []);

  useEffect(() => {
    const t = setInterval(
      () => setNow(new Date()),
      60_000
    );
    return () => clearInterval(t);
  }, []);

  const eadDate = useMemo(
    () => (eadValue ? parseEadInput(eadValue) : null),
    [eadValue]
  );

  const { milestones, programEnd, badGrad } = useMemo(() => {
    if (!profile) {
      return {
        milestones: [] as TimelineMilestone[],
        programEnd: null as Date | null,
        badGrad: false,
      };
    }
    const pe = parseProgramEnd(profile.graduationDate);
    if (!pe || pe.getTime() === 0) {
      return { milestones: [], programEnd: null, badGrad: true };
    }
    const { milestones: ms } = buildOptMilestones(profile.graduationDate, {
      optEadEnd: eadDate ?? undefined,
    });
    return { milestones: ms, programEnd: pe, badGrad: false };
  }, [profile, eadDate]);

  const onSaveEad = useCallback(() => {
    if (!eadValue.trim()) {
      clearOptMeta();
      return;
    }
    if (parseEadInput(eadValue)) saveOptMeta({ optEadEnd: eadValue.trim() });
  }, [eadValue]);

  if (!hydrated) {
    return (
      <div className="animate-pulse rounded-lg bg-slate-100 p-8 text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-slate-700">Complete your profile to see your timeline.</p>
        <Link
          href="/"
          className="mt-4 inline-block font-medium text-[#E03A3E] underline-offset-2 hover:underline"
        >
          Go to home
        </Link>
      </div>
    );
  }

  if (badGrad) {
    return (
      <p className="text-sm text-amber-800">
        We couldn’t read your expected graduation. Update it on the home page.
      </p>
    );
  }

  const f1 = profile.visaType === "F-1";

  return (
    <div className="space-y-8">
      <section
        className="rounded-lg border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-medium">Not legal advice</p>
        <p className="mt-1 text-amber-900/90">
          All dates are estimates for planning. They do not match your I‑20 or USCIS
          case automatically. Confirm with your DSO, your I‑20, and current SEVP /
          USCIS guidance.
        </p>
      </section>

      {f1 ? null : (
        <p className="rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-800">
          This tool models typical <strong className="font-semibold">F‑1</strong>{" "}
          post‑completion OPT. If you are J‑1 or other status, your rules differ — work
          with your DSO/RO.
        </p>
      )}

      {programEnd ? (
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">Assumed program end: </span>
          {formatDate(programEnd)} (from “{profile.graduationDate}”, last day of
          that month, UTC)
        </p>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          OPT & EAD
        </h2>
        <div className="space-y-3">
          {milestones.map((m) => (
            <MilestoneCard key={m.id} m={m} now={now} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          STEM extension (optional)
        </h2>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-600">
            To show STEM extension filing window milestones, add your current
            post‑completion <strong>EAD end date</strong> (from your card, YYYY-MM-DD).
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex flex-1 flex-col gap-1 text-left">
              <span className="text-xs font-medium text-slate-700">EAD end date</span>
              <input
                type="date"
                value={eadValue}
                onChange={(e) => setEadValue(e.target.value)}
                onBlur={onSaveEad}
                className="h-10 rounded-md border border-slate-200 px-2 text-sm focus:border-[#E03A3E] focus:outline-none focus:ring-1 focus:ring-[#E03A3E]"
              />
            </label>
            <button
              type="button"
              onClick={onSaveEad}
              className="h-10 rounded-md bg-[#E03A3E] px-4 text-sm font-medium text-white hover:brightness-95"
            >
              Save
            </button>
            <a
              href={UMD_SOURCES.stem_opt}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center text-sm text-[#E03A3E] underline"
            >
              UMD STEM OPT
            </a>
          </div>
          {!eadValue.trim() ? (
            <p className="mt-2 text-xs text-slate-500">
              Add your EAD end date to unlock STEM extension countdowns.
            </p>
          ) : !parseEadInput(eadValue) ? (
            <p className="mt-2 text-xs text-amber-700">Use a valid YYYY-MM-DD date.</p>
          ) : null}
        </div>
      </section>

      <section
        className="rounded-xl border-2 border-dashed border-[#E03A3E]/30 bg-slate-50/80 p-4"
      >
        <h2 className="text-sm font-semibold text-slate-900">CPT</h2>
        <p className="mt-1 text-sm text-slate-600">
          CPT depends on your enrollment, job offer, and I‑20 authorization — there
          is no one national “deadline from graduation.” Check with your DSO before
          each work term.
        </p>
        <a
          href={UMD_SOURCES.cpt}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-medium text-[#E03A3E] underline"
        >
          UMD CPT information
        </a>
      </section>
    </div>
  );
}
