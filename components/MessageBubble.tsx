"use client";

import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";

import type { Message } from "@/types";
import { SourceCard } from "@/components/SourceCard";
import { cn } from "@/lib/utils";

function formatTime(d: Date) {
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function markdownComponents(isUser: boolean): Components {
  const linkClass = isUser
    ? "font-medium text-white underline decoration-white/80 underline-offset-2 hover:decoration-white"
    : "font-medium text-[#E03A3E] underline decoration-[#E03A3E]/60 underline-offset-2 hover:decoration-[#E03A3E]";

  return {
    p: ({ children }) => (
      <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
    ),
    strong: ({ children }) => (
      <strong
        className={cn(
          "font-bold",
          isUser ? "text-white" : "text-slate-900"
        )}
      >
        {children}
      </strong>
    ),
    em: ({ children }) => (
      <em
        className={cn(
          "italic",
          isUser ? "text-white/95" : "text-slate-800"
        )}
      >
        {children}
      </em>
    ),
    ul: ({ children }) => (
      <ul className="my-2 list-disc space-y-1 pl-4">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="my-2 list-decimal space-y-1 pl-4">{children}</ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        {children}
      </a>
    ),
    h1: ({ children }) => (
      <h1 className="mb-2 text-base font-semibold leading-snug">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="mb-2 text-sm font-semibold leading-snug">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mb-1 text-sm font-semibold leading-snug">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className={cn(
          "my-2 border-l-2 pl-3 italic",
          isUser ? "border-white/60 text-white/95" : "border-slate-400 text-slate-800"
        )}
      >
        {children}
      </blockquote>
    ),
    hr: () => (
      <hr
        className={cn(
          "my-3 border-0 border-t",
          isUser ? "border-white/40" : "border-slate-300"
        )}
      />
    ),
    code: ({ className, children, ...rest }) => {
      const inline = !className;
      if (inline) {
        return (
          <code
            className={cn(
              "rounded px-1 py-0.5 font-mono text-[0.9em]",
              isUser
                ? "bg-white/25 text-white"
                : "bg-slate-300/90 text-slate-900"
            )}
            {...rest}
          >
            {children}
          </code>
        );
      }
      return (
        <code
          className={cn(
            "block w-full overflow-x-auto rounded-md p-2 font-mono text-[0.85em] leading-relaxed",
            isUser ? "bg-black/30 text-white" : "bg-slate-800 text-slate-100"
          )}
          {...rest}
        >
          {children}
        </code>
      );
    },
    pre: ({ children }) => (
      <pre
        className={cn(
          "my-2 overflow-x-auto rounded-md p-0",
          isUser ? "bg-black/30" : "bg-slate-800"
        )}
      >
        {children}
      </pre>
    ),
  };
}

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const components = markdownComponents(isUser);

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1.5",
        isUser ? "items-end" : "items-start"
      )}
    >
      <div
        className={cn(
          "max-w-[min(85%,28rem)] rounded-2xl px-4 py-2.5 text-sm shadow-sm [&_*]:break-words",
          isUser
            ? "rounded-br-md bg-[#E03A3E] text-white"
            : "rounded-bl-md bg-slate-200 text-slate-900"
        )}
      >
        <div className="whitespace-normal">
          <ReactMarkdown components={components}>
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
      <time
        dateTime={message.timestamp.toISOString()}
        className="px-1 text-[11px] text-slate-500"
      >
        {formatTime(message.timestamp)}
      </time>
      {message.source ? (
        <div className={cn("max-w-[min(85%,28rem)]", isUser && "flex justify-end")}>
          <SourceCard source={message.source} />
        </div>
      ) : null}
    </div>
  );
}
