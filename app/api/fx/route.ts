import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FRANKFURTER =
  "https://api.frankfurter.app/latest";

type FrankfurterRes = {
  amount: number;
  base: string;
  date: string;
  rates: { USD?: number };
};

function parseQuery(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = (searchParams.get("from") ?? "USD").trim().toUpperCase();
  const amountRaw = searchParams.get("amount");
  const amount = amountRaw != null ? Number.parseFloat(amountRaw) : NaN;
  return { from, amount };
}

export async function GET(req: Request) {
  const { from, amount } = parseQuery(req);

  if (from.length !== 3) {
    return NextResponse.json(
      { error: "Query `from` must be a 3-letter currency code (e.g. INR)." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return NextResponse.json(
      { error: "Query `amount` must be a non-negative number." },
      { status: 400 }
    );
  }

  if (from === "USD") {
    const d = new Date();
    return NextResponse.json({
      from: "USD",
      amount,
      usd: amount,
      asOf: d.toISOString().slice(0, 10),
      source: "passthrough",
    });
  }

  const url = `${FRANKFURTER}?from=${encodeURIComponent(from)}&to=USD&amount=${encodeURIComponent(
    String(amount)
  )}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json(
        { error: "FX provider returned an error. Try again later." },
        { status: 502 }
      );
    }
    const data = (await res.json()) as FrankfurterRes;
    const usd = data.rates.USD;
    if (typeof usd !== "number" || !Number.isFinite(usd)) {
      return NextResponse.json(
        { error: "Could not parse conversion result." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      from,
      amount,
      usd,
      asOf: data.date,
      source: "frankfurter",
    });
  } catch {
    return NextResponse.json(
      { error: "Network error calling FX service." },
      { status: 502 }
    );
  }
}
