import { NextResponse } from "next/server";

import {
  parseIntent,
  resolveLegacyCampusIntentUrl,
  UMD_SOURCES,
  UMD_URLS,
} from "@/lib/constants";
import { getCachedScrape } from "@/lib/cache";
import { scrapeUMDPage, scrapeUmdPage } from "@/lib/scraper";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      url?: string;
      intent?: string;
      useCache?: boolean;
    };

    const issIntent = body.intent ? parseIntent(body.intent) : null;
    if (issIntent) {
      const fetcher = () => scrapeUMDPage(issIntent);
      const scraped =
        body.useCache === false
          ? await fetcher()
          : await getCachedScrape(issIntent, fetcher);

      if (!scraped) {
        return NextResponse.json(
          { error: "Failed to fetch or parse the page for this intent." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        url: scraped.source,
        title: `${issIntent.replace(/_/g, " ")} · UMD`,
        text: scraped.content,
        links: [] as { href: string; text: string }[],
        fetchedAt: scraped.scrapedAt,
      });
    }

    let url = body.url?.trim();
    const legacyIntent = body.intent?.trim();
    if (!url && legacyIntent) {
      const resolved = resolveLegacyCampusIntentUrl(legacyIntent);
      if (!resolved) {
        return NextResponse.json(
          {
            error:
              "Unknown intent. Pass an ISSO `intent` key, a legacy campus keyword, or a full `url`.",
            issoIntents: Object.keys(UMD_SOURCES),
            legacyIntents: Object.keys(UMD_URLS),
          },
          { status: 400 }
        );
      }
      url = resolved;
    }

    if (!url) {
      return NextResponse.json(
        { error: "Provide `url` and/or `intent` in the JSON body." },
        { status: 400 }
      );
    }

    const page = await scrapeUmdPage(url, { useCache: body.useCache });
    return NextResponse.json(page);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Scrape failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
