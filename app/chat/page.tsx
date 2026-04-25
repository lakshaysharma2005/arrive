import Link from "next/link";

import { ChatWindow } from "@/components/ChatWindow";
import { EXPENSES_PATH, HUB_PATH } from "@/lib/routes";

export default function ChatPage() {
  return (
    <main className="flex h-[100dvh] max-w-2xl flex-col bg-white sm:mx-auto sm:border-x sm:border-slate-200">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">
            IntlPath
          </h1>
          <p className="text-xs text-slate-500">Your AI advisor for life at UMD</p>
        </div>
        <nav className="flex flex-wrap items-center justify-end gap-3 text-sm">
          <Link
            href={HUB_PATH}
            className="font-medium text-[#E03A3E] underline-offset-4 hover:underline"
          >
            App menu
          </Link>
          <Link
            href={EXPENSES_PATH}
            className="font-medium text-slate-600 underline-offset-4 hover:underline"
          >
            Expenses
          </Link>
          <Link
            href="/deadline-dashboard"
            className="font-medium text-slate-600 underline-offset-4 hover:underline"
          >
            Deadlines
          </Link>
          <Link
            href="/"
            className="font-medium text-slate-600 underline-offset-4 hover:underline"
          >
            Home
          </Link>
        </nav>
      </header>
      <div className="min-h-0 flex-1">
        <ChatWindow />
      </div>
    </main>
  );
}
