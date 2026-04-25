import Link from "next/link";
import { MessageCircle, CalendarClock, Sparkles, Wallet } from "lucide-react";

import { EXPENSES_PATH } from "@/lib/routes";

const features: {
  href: string;
  title: string;
  description: string;
  icon: typeof MessageCircle;
  cta: string;
}[] = [
  {
    href: "/chat",
    title: "IntlPath chat",
    description:
      "Ask CPT, OPT, travel, SHIP, banking, and more. Answers use your profile and official UMD / ISSO pages when relevant.",
    icon: MessageCircle,
    cta: "Open chat",
  },
  {
    href: "/deadline-dashboard",
    title: "Deadline tracker",
    description:
      "OPT and STEM planning dates from your expected graduation, with countdowns. Optional: add your EAD end for STEM windows.",
    icon: CalendarClock,
    cta: "Open deadlines",
  },
  {
    href: EXPENSES_PATH,
    title: "Money & expenses",
    description:
      "Track what you spend, convert from your home currency to an estimated US dollar amount, and review common cost categories for students.",
    icon: Wallet,
    cta: "Open expenses",
  },
];

export function FeatureHub() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          What would you like to do?
        </h1>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Choose a feature. You can switch anytime from the header links.
        </p>
      </header>

      <ul className="space-y-4" role="list">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <li key={f.href}>
              <Link
                href={f.href}
                className="block rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md transition hover:border-[#E03A3E]/30 hover:shadow-lg"
              >
                <div className="flex gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E03A3E]/10 text-[#E03A3E]"
                    aria-hidden
                  >
                    <Icon className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {f.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {f.description}
                    </p>
                    <span className="mt-3 inline-flex text-sm font-semibold text-[#E03A3E]">
                      {f.cta} →
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}

        <li>
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/80 p-5 text-center sm:text-left">
            <p className="text-sm text-slate-500">
              <Sparkles
                className="mx-auto mb-2 h-5 w-5 text-slate-400 sm:mx-0 sm:mb-0 sm:inline"
                strokeWidth={2}
                aria-hidden
              />
              <span className="sm:ml-2">More features are on the way. Ask the chat for ideas.</span>
            </p>
          </div>
        </li>
      </ul>
    </div>
  );
}
