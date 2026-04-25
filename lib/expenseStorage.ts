import type { Expense } from "@/types";

export const EXPENSES_KEY = "arrive_expenses";

function isExpenseArray(x: unknown): x is Expense[] {
  return (
    Array.isArray(x) &&
    x.every(
      (e) =>
        e &&
        typeof e === "object" &&
        typeof (e as Expense).id === "string" &&
        typeof (e as Expense).amountUsd === "number" &&
        typeof (e as Expense).date === "string"
    )
  );
}

export function loadExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EXPENSES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!isExpenseArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
}
