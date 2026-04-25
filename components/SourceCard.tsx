interface SourceCardProps {
  /** Official UMD / ISSO page URL. */
  source: string;
}

export function SourceCard({ source }: SourceCardProps) {
  let host = source;
  try {
    host = new URL(source).hostname.replace(/^www\./, "");
  } catch {
    /* keep raw */
  }

  return (
    <a
      href={source}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-2 rounded-full border-2 border-[#E03A3E] bg-white px-3 py-1.5 text-left shadow-sm transition hover:bg-red-50"
    >
      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-[#E03A3E]">
        Official UMD Source
      </span>
      <span className="truncate text-xs font-medium text-slate-700 underline-offset-2 hover:underline">
        {host}
      </span>
    </a>
  );
}
