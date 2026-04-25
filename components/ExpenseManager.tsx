"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { Expense, ExpenseCategory } from "@/types";
import { loadExpenses, saveExpenses } from "@/lib/expenseStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CURRENCIES = [
  { code: "USD", name: "US dollar" },
  { code: "INR", name: "Indian rupee" },
  { code: "CNY", name: "Chinese yuan" },
  { code: "KRW", name: "Korean won" },
  { code: "BRL", name: "Brazilian real" },
  { code: "GBP", name: "British pound" },
  { code: "EUR", name: "Euro" },
  { code: "MXN", name: "Mexican peso" },
  { code: "NGN", name: "Nigerian naira" },
  { code: "JPY", name: "Japanese yen" },
  { code: "THB", name: "Thai baht" },
] as const;

const CATEGORIES: ExpenseCategory[] = [
  "Housing",
  "Food",
  "Transport",
  "Health / SHIP",
  "SEVIS / I-901",
  "Tuition & fees",
  "Visa / travel",
  "Phone / bank fees",
  "Remittance",
  "Other",
];

function newId() {
  return crypto.randomUUID();
}

function ymdLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function inMonth(ymd: string, y: number, m0: number) {
  const [Y, M] = ymd.split("-").map(Number);
  return Y === y && (M ?? 0) - 1 === m0;
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function origFmt(amount: number, code: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${code}`;
  }
}

const INFO_ITEMS: { label: string; blurb: string }[] = [
  {
    label: "SEVIS (I-901) fee",
    blurb: "A common upfront government fee for F/M status; check current amount on the official SEVP site before paying.",
  },
  {
    label: "Housing deposit + first month",
    blurb: "Often first+last and security; varies widely by on vs off campus.",
  },
  {
    label: "Health insurance (SHIP or waiver)",
    blurb: "University plan or approved alternate — compare annual and semester options.",
  },
  {
    label: "Remittance and wire fees",
    blurb: "Banks and money transfer services charge fees and use their own rates.",
  },
  {
    label: "Phone, winter gear, and transport",
    blurb: "Plan for seasonal clothes and a campus transit pass or car if needed.",
  },
];

/** Typical I-901 amount in USD for quick add (round number; user should verify). */
const TEMPLATE_SEVIS_USD = 350;

type FxOk = { usd: number; asOf: string };

export function ExpenseManager() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filterMonth, setFilterMonth] = useState<"all" | "this">("this");
  const [label, setLabel] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [category, setCategory] = useState<ExpenseCategory>("Housing");
  const [date, setDate] = useState(ymdLocal(new Date()));
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const now = new Date();
  const y = now.getFullYear();
  const m0 = now.getMonth();

  useEffect(() => {
    setExpenses(loadExpenses());
  }, []);

  const visible = useMemo(() => {
    if (filterMonth === "all") return expenses;
    return expenses.filter((e) => inMonth(e.date, y, m0));
  }, [expenses, filterMonth, y, m0]);

  const totalUsd = useMemo(
    () => visible.reduce((s, e) => s + e.amountUsd, 0),
    [visible]
  );


  const convertToUsd = useCallback(
    async (from: string, amount: number): Promise<FxOk> => {
      if (from === "USD")
        return { usd: amount, asOf: ymdLocal(new Date()) };
      const res = await fetch(
        `/api/fx?from=${encodeURIComponent(from)}&amount=${encodeURIComponent(
          String(amount)
        )}`
      );
      const data = (await res.json()) as { usd?: number; asOf?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Conversion failed");
      if (typeof data.usd !== "number") throw new Error("Invalid conversion");
      return {
        usd: data.usd,
        asOf: (data.asOf ?? ymdLocal(new Date())).slice(0, 10),
      };
    },
    []
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const num = Number.parseFloat(amountStr.replace(/,/g, "").trim());
    if (!Number.isFinite(num) || num < 0) {
      setFormError("Enter a valid non-negative amount.");
      return;
    }
    if (!label.trim()) {
      setFormError("Add a short label (e.g. “August rent”).");
      return;
    }
    setSaving(true);
    try {
      const { usd, asOf } = await convertToUsd(currency, num);
      const ex: Expense = {
        id: newId(),
        label: label.trim(),
        amountOriginal: num,
        currencyCode: currency,
        amountUsd: usd,
        usdAsOf: asOf,
        category,
        date,
        notes: notes.trim() || undefined,
      };
      setExpenses((prev) => {
        const next = [ex, ...prev];
        saveExpenses(next);
        return next;
      });
      setLabel("");
      setAmountStr("");
      setNotes("");
      setFormError(null);
    } catch (er) {
      setFormError(er instanceof Error ? er.message : "Could not add expense.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (id: string) => {
    if (!window.confirm("Remove this expense?")) return;
    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveExpenses(next);
      return next;
    });
  };

  const prefillSevis = () => {
    setLabel("SEVIS I-901 (verify current fee)");
    setCategory("SEVIS / I-901");
    setAmountStr(String(TEMPLATE_SEVIS_USD));
    setCurrency("USD");
    setFormError(null);
  };

  const prefillHousing = () => {
    setLabel("Housing (deposit / rent)");
    setCategory("Housing");
    setAmountStr("");
    setFormError(null);
  };

  return (
    <div className="space-y-8">
      <section
        className="rounded-lg border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950"
        role="note"
      >
        <p className="font-medium">Indicative rates, not financial advice</p>
        <p className="mt-1 text-amber-900/90">
          USD amounts from foreign currency use a public daily reference rate (not a
          bank or wire rate). For large transfers, confirm with your bank. IntlPath
          is not a financial or legal advisor.
        </p>
      </section>

      <section
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        aria-labelledby="add-heading"
      >
        <h2 id="add-heading" className="text-lg font-semibold text-slate-900">
          Add an expense
        </h2>
        <p className="mb-4 text-sm text-slate-600">
          We convert to USD for a single place to compare. Save after travel or
          shopping to track your semester.
        </p>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="exp-label">What was it?</Label>
            <Input
              id="exp-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Wire from home, August rent"
              className="border-slate-200"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="exp-amount">Amount</Label>
              <Input
                id="exp-amount"
                inputMode="decimal"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0.00"
                className="border-slate-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-currency">Currency</Label>
              <select
                id="exp-currency"
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="exp-cat">Category</Label>
              <select
                id="exp-cat"
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ExpenseCategory)
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-date">Date</Label>
              <Input
                id="exp-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="border-slate-200"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="exp-notes">Notes (optional)</Label>
            <Input
              id="exp-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-slate-200"
            />
          </div>
          {formError ? (
            <p className="text-sm font-medium text-amber-800" role="alert">
              {formError}
            </p>
          ) : null}
          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-[#E03A3E] text-white hover:bg-[#c93232] sm:w-auto"
          >
            {saving ? "Converting & saving…" : "Add expense"}
          </Button>
        </form>
        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="text-xs font-medium text-slate-500">Quick pre-fill (edit amounts)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={prefillSevis}>
              SEVIS (USD ~{TEMPLATE_SEVIS_USD} — verify)
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={prefillHousing}>
              Housing row
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="reference-heading">
        <h2 id="reference-heading" className="text-lg font-semibold text-slate-900">
          Expenses you might see in the U.S.
        </h2>
        <p className="text-sm text-slate-600">
          These are common categories for international students — not automatic
          charges, and costs change by campus and year.
        </p>
        <ul className="mt-3 space-y-2">
          {INFO_ITEMS.map((it) => (
            <li
              key={it.label}
              className="rounded-lg border border-slate-200/90 bg-slate-50/80 px-3 py-2 text-sm"
            >
              <span className="font-medium text-slate-800">{it.label}</span>
              <span className="text-slate-600"> — {it.blurb}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3" aria-labelledby="list-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="list-heading" className="text-lg font-semibold text-slate-900">
            Your expenses
          </h2>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Show:</span>
            <select
              className="rounded-md border border-slate-200 bg-white px-2 py-1"
              value={filterMonth}
              onChange={(e) =>
                setFilterMonth(e.target.value as "all" | "this")
              }
            >
              <option value="this">This month</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>
        <p className="text-sm text-slate-600">
          Total in view:{" "}
          <span className="text-lg font-bold text-slate-900">
            {money.format(totalUsd)}
          </span>
        </p>
        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-500">
            No expenses in this view yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-2" role="list">
            {visible
              .slice()
              .sort(
                (a, b) =>
                  new Date(b.date).getTime() - new Date(a.date).getTime()
              )
              .map((e) => (
                <li
                  key={e.id}
                  className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{e.label}</p>
                    <p className="text-xs text-slate-500">
                      {e.category} · {e.date}
                      {e.notes ? ` · ${e.notes}` : ""}
                    </p>
                    <p className="text-xs text-slate-500">
                      {origFmt(e.amountOriginal, e.currencyCode)} → USD as of{" "}
                      {e.usdAsOf}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-lg font-bold text-[#E03A3E]">
                      {money.format(e.amountUsd)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onDelete(e.id)}
                      className="text-xs font-medium text-slate-500 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}
