import Link from "next/link";

import { ExpenseManager } from "@/components/ExpenseManager";
import { HUB_PATH } from "@/lib/routes";

export const metadata = {
  title: "Expenses | IntlPath",
  description: "Track spending and convert to US dollars (indicative rates).",
};

export default function ExpensesPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-lg">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Money & expenses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add amounts in your currency; we show an estimated US dollar value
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
              href="/chat"
              className="text-slate-600 hover:underline"
            >
              Chat
            </Link>
            <Link
              href="/deadline-dashboard"
              className="text-slate-600 hover:underline"
            >
              Deadlines
            </Link>
            <Link href="/" className="text-slate-600 hover:underline">
              Home
            </Link>
          </nav>
        </header>
        <ExpenseManager />
      </div>
    </main>
  );
}
