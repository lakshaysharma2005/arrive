import { NextResponse } from "next/server";

import { detectIntent } from "@/lib/constants";
import { getCachedScrape } from "@/lib/cache";
import { getAnthropicClient, INTLPATH_MODEL } from "@/lib/anthropic";
import { scrapeUMDPage } from "@/lib/scraper";
import type { Message, UserProfile } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const VISAS = new Set<UserProfile["visaType"]>(["F-1", "J-1", "Other"]);
const DEGREES = new Set<UserProfile["degree"]>(["Bachelor", "Master", "PhD"]);

function parseUserProfile(raw: unknown): UserProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.name !== "string" || !o.name.trim()) return null;
  if (o.university !== "umd") return null;
  if (typeof o.visaType !== "string" || !VISAS.has(o.visaType as UserProfile["visaType"]))
    return null;
  if (typeof o.major !== "string" || !o.major.trim()) return null;
  if (typeof o.graduationDate !== "string" || !o.graduationDate.trim())
    return null;
  if (typeof o.degree !== "string" || !DEGREES.has(o.degree as UserProfile["degree"]))
    return null;
  return {
    name: o.name.trim(),
    university: "umd",
    visaType: o.visaType as UserProfile["visaType"],
    major: o.major.trim(),
    graduationDate: o.graduationDate.trim(),
    degree: o.degree as UserProfile["degree"],
  };
}

function parseChatMessages(raw: unknown): Message[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Message[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const m = item as Record<string, unknown>;
    if (m.role !== "user" && m.role !== "assistant") return null;
    if (typeof m.content !== "string") return null;
    const ts =
      m.timestamp != null
        ? new Date(String(m.timestamp))
        : new Date();
    if (Number.isNaN(ts.getTime())) return null;
    out.push({
      role: m.role,
      content: m.content,
      source: typeof m.source === "string" ? m.source : undefined,
      timestamp: ts,
    });
  }
  return out;
}

function lastUserContent(messages: Message[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") {
      const t = messages[i].content.trim();
      return t.length ? t : null;
    }
  }
  return null;
}

function buildSystemPrompt(
  profile: UserProfile,
  scrape: { content: string; source: string } | null
): string {
  const lines = [
    'Role: You are IntlPath, an AI advisor for international students at the University of Maryland.',
    "",
    "Student profile:",
    `- Visa type: ${profile.visaType}`,
    `- Expected graduation: ${profile.graduationDate}`,
    `- Major: ${profile.major}`,
    `- Degree: ${profile.degree}`,
    `- Name: ${profile.name}`,
    "",
  ];

  if (scrape) {
    lines.push(
      `Official page excerpt (source URL — cite this URL when you use this material): ${scrape.source}`,
      "",
      "--- Page content ---",
      scrape.content,
      "",
      "When you rely on the excerpt above, cite the source URL. The page may be incomplete or outdated; say so if unsure."
    );
  }

  lines.push(
    "Hard rule: Never guess on immigration matters. Always say \"confirm with your DSO\" when uncertain.",
    "",
    "Tone: friendly, direct, no fluff."
  );

  return lines.join("\n");
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      messages?: unknown;
      userProfile?: unknown;
    };

    const userProfile = parseUserProfile(body.userProfile);
    if (!userProfile) {
      return NextResponse.json(
        {
          error:
            "Invalid or missing userProfile (name, university: umd, visaType, major, graduationDate, degree).",
        },
        { status: 400 }
      );
    }

    const messages = parseChatMessages(body.messages);
    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "messages must be a non-empty array of { role, content }." },
        { status: 400 }
      );
    }

    const lastUser = lastUserContent(messages);
    if (!lastUser) {
      return NextResponse.json(
        { error: "No user message with non-empty content found." },
        { status: 400 }
      );
    }

    const intent = detectIntent(lastUser);
    let scrape: { content: string; source: string } | null = null;
    if (intent) {
      scrape = await getCachedScrape(intent, () => scrapeUMDPage(intent));
    }

    const system = buildSystemPrompt(userProfile, scrape);
    const sourceUrl = scrape?.source ?? null;

    const anthropicMessages = messages
      .filter((m) => m.content.trim().length > 0)
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    if (anthropicMessages.length === 0) {
      return NextResponse.json(
        { error: "All messages were empty after trimming." },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();
    const response = await client.messages.create({
      model: INTLPATH_MODEL,
      max_tokens: 4096,
      system,
      messages: anthropicMessages,
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const message =
      textBlock && textBlock.type === "text" ? textBlock.text : "";

    return NextResponse.json({
      message,
      source: sourceUrl,
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Chat request failed unexpectedly.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
