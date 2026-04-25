import Link from "next/link";

import { DeadlineDashboard } from "@/components/DeadlineDashboard";
import { EXPENSES_PATH, HUB_PATH } from "@/lib/routes";

export default function DeadlineDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-lg">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Deadline tracker
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              F‑1 OPT and STEM (optional) from your expected graduation
            </p>
          </div>
          <nav className="flex flex-col items-end gap-1 text-sm">
            <Link
              href={HUB_PATH}
              className="font-medium text-[#E03A3E] hover:underline"
            >
              App menu
            </Link>
            <Link
              href={EXPENSES_PATH}
              className="text-slate-600 hover:underline"
            >
              Expenses
            </Link>
            <Link
              href="/chat"
              className="text-slate-600 hover:underline"
            >
              Chat
            </Link>
            <Link
              href="/"
              className="text-slate-600 hover:underline"
            >
              Home
            </Link>
          </nav>
        </header>
        <DeadlineDashboard />
      </div>
    </main>
  );
}
