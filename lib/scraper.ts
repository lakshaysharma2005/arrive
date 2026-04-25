import axios from "axios";
import * as cheerio from "cheerio";

import { UMD_SOURCES } from "@/lib/constants";
import { cacheGet, cacheSet } from "@/lib/cache";
import type { Intent } from "@/types";

export interface ScrapedPage {
  url: string;
  title: string;
  text: string;
  links: { href: string; text: string }[];
  fetchedAt: string;
}

export interface UMDScrapePayload {
  content: string;
  source: string;
  scrapedAt: string;
}

const USER_AGENT =
  "ArriveCampusBot/0.1 (+https://example.local; campus assistant)";

function normalizeUrl(base: string, href: string): string | null {
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
}

function stripChrome($: ReturnType<typeof cheerio.load>) {
  $(
    "script, style, noscript, svg, iframe, template, link[rel='stylesheet']"
  ).remove();
  $(
    "nav, footer, header, aside, [role='navigation'], [role='banner'], [role='contentinfo'], [role='complementary']"
  ).remove();
}

/**
 * Fetches the ISSO/campus page for `intent`, keeps main-ish content only.
 * Returns `null` if the request fails or the page cannot be parsed.
 */
export async function scrapeUMDPage(
  intent: Intent
): Promise<UMDScrapePayload | null> {
  const source = UMD_SOURCES[intent];
  if (!source) return null;

  try {
    const { data: html } = await axios.get<string>(source, {
      headers: { "User-Agent": USER_AGENT },
      timeout: 20_000,
      responseType: "text",
      validateStatus: (s) => s >= 200 && s < 400,
    });

    const $ = cheerio.load(html);
    stripChrome($);

    const main =
      $("main").first().length > 0
        ? $("main").first()
        : $(
            "#main-content, #content, #main, article, .main-content, .region-content, .content"
          ).first();

    const block = main.length > 0 ? main : $("body");
    const content = block
      .text()
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 12_000);

    if (!content) return null;

    return {
      content,
      source,
      scrapedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function scrapeUmdPage(
  url: string,
  options?: { useCache?: boolean }
): Promise<ScrapedPage> {
  const useCache = options?.useCache !== false;
  const cacheKey = `scrape:${url}`;
  if (useCache) {
    const cached = cacheGet<ScrapedPage>(cacheKey);
    if (cached) return cached;
  }

  const { data: html } = await axios.get<string>(url, {
    headers: { "User-Agent": USER_AGENT },
    timeout: 20_000,
    responseType: "text",
    validateStatus: (s) => s >= 200 && s < 400,
  });

  const $ = cheerio.load(html);
  stripChrome($);

  const title =
    $("title").first().text().trim() ||
    $("h1").first().text().trim() ||
    "Untitled";

  const mainBlock =
    $("main").first().length > 0
      ? $("main").first()
      : $("#main-content, #content, article, .content").first();
  const main =
    mainBlock.length > 0 ? mainBlock.text() : $("body").text();

  const text = main.replace(/\s+/g, " ").trim().slice(0, 12_000);

  const links: { href: string; text: string }[] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || href.startsWith("#") || href.startsWith("javascript:"))
      return;
    const abs = normalizeUrl(url, href);
    if (!abs) return;
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t.length > 0 && t.length < 200) {
      links.push({ href: abs, text: t });
    }
  });

  const unique = new Map<string, { href: string; text: string }>();
  for (const l of links) {
    if (!unique.has(l.href)) unique.set(l.href, l);
    if (unique.size >= 24) break;
  }

  const result: ScrapedPage = {
    url,
    title,
    text,
    links: Array.from(unique.values()),
    fetchedAt: new Date().toISOString(),
  };

  if (useCache) cacheSet(cacheKey, result);
  return result;
}
