import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

/** Default model; override via env if needed. */
export const DEFAULT_CLAUDE_MODEL =
  process.env.ANTHROPIC_MODEL ?? "claude-3-5-haiku-20241022";

/** IntlPath chat route (Opus 4.5 alias per Anthropic API). */
export const INTLPATH_MODEL =
  process.env.ANTHROPIC_INTLPATH_MODEL ?? "claude-opus-4-5";
