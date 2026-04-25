"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Message, UserProfile } from "@/types";
import { loadUserProfile } from "@/lib/profileStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageBubble } from "@/components/MessageBubble";

const SUGGESTED_PROMPTS = [
  "How do I apply for CPT?",
  "When should I apply for OPT?",
  "How do I open a bank account?",
  "What SIM card should I get?",
  "How do I file taxes as F-1?",
] as const;

function loadProfile(): UserProfile | null {
  return loadUserProfile();
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-slate-200 px-4 py-3"
        role="status"
        aria-label="Assistant is typing"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 animate-bounce rounded-full bg-slate-500"
            style={{ animationDelay: `${i * 160}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ChatWindow() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<Message[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const greeting = useMemo(() => {
    const n = profile?.name?.trim();
    return n
      ? `Hi ${n} — ask anything about CPT, OPT, banking, taxes, and more.`
      : "Ask anything about CPT, OPT, banking, taxes, and more.";
  }, [profile]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  const sendMessage = useCallback(async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    const nextMessages = [...messagesRef.current, userMessage];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const currentProfile = loadProfile();

    if (!currentProfile) {
      const withNote: Message[] = [
        ...nextMessages,
        {
          role: "assistant",
          content:
            "Complete your profile on the home page before chatting (visa, major, graduation).",
          timestamp: new Date(),
        },
      ];
      messagesRef.current = withNote;
      setMessages(withNote);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
            source: m.source,
            timestamp: m.timestamp.toISOString(),
          })),
          userProfile: currentProfile,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        source?: string | null;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Chat failed");
      }

      const assistant: Message = {
        role: "assistant",
        content: data.message ?? "",
        timestamp: new Date(),
        ...(data.source ? { source: data.source } : {}),
      };
      setMessages((prev) => {
        const merged = [...prev, assistant];
        messagesRef.current = merged;
        return merged;
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setMessages((prev) => {
        const merged = [
          ...prev,
          {
            role: "assistant",
            content: `Error: ${msg}`,
            timestamp: new Date(),
          } as Message,
        ];
        messagesRef.current = merged;
        return merged;
      });
    } finally {
      setLoading(false);
    }
  }, [loading]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-50">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3">
        {messages.length === 0 ? (
          <div className="mx-auto max-w-xl space-y-4">
            <p className="text-center text-sm text-slate-600">{greeting}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 shadow-sm transition hover:border-[#E03A3E]/40 hover:bg-red-50/80 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mx-auto flex max-w-xl flex-col gap-4">
          {messages.map((m, i) => (
            <MessageBubble
              key={`${m.timestamp.getTime()}-${m.role}-${i}`}
              message={m}
            />
          ))}
          {loading ? <TypingIndicator /> : null}
          <div ref={bottomRef} className="h-px shrink-0" aria-hidden />
        </div>
      </div>

      <div className="shrink-0 border-t border-slate-200 bg-white p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        <form
          onSubmit={onSubmit}
          className="mx-auto flex max-w-xl gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message IntlPath…"
            disabled={loading}
            className="min-h-10 flex-1 border-slate-200 focus-visible:border-[#E03A3E] focus-visible:ring-[#E03A3E]"
            autoComplete="off"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="shrink-0 bg-[#E03A3E] text-white hover:bg-[#c93232]"
          >
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
