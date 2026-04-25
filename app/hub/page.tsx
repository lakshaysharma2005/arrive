import Link from "next/link";

import { FeatureHub } from "@/components/FeatureHub";

export default function HubPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          <span className="text-[#E03A3E] font-semibold">IntlPath</span>
        </p>
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:underline"
        >
          Edit profile
        </Link>
      </div>
      <FeatureHub />
    </main>
  );
}
