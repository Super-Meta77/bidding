"use client";

import { useRef } from "react";
import { IconButton } from "@/components/ui/Button";
import {
  BoldIcon,
  HeadingIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
} from "@/components/ui/icons";

type CaretRange = { start: number; end: number };

/**
 * A plain textarea with a small formatting toolbar. Deliberately not a code
 * editor component: proposals are prose, and a textarea keeps typing latency at
 * zero no matter how long the proposal gets.
 */
export function MarkdownEditor({
  value,
  onChange,
  onScroll,
  scrollRef,
}: {
  value: string;
  onChange: (next: string) => void;
  onScroll?: (ratio: number) => void;
  scrollRef?: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const localRef = useRef<HTMLTextAreaElement>(null);
  const ref = scrollRef ?? localRef;

  /** Replaces the current selection and restores a sensible caret position. */
  function replaceSelection(
    transform: (selected: string) => { text: string; select?: CaretRange },
  ) {
    const node = ref.current;
    if (!node) return;

    const { selectionStart, selectionEnd } = node;
    const selected = value.slice(selectionStart, selectionEnd);
    const { text, select } = transform(selected);

    onChange(value.slice(0, selectionStart) + text + value.slice(selectionEnd));

    requestAnimationFrame(() => {
      node.focus();
      node.setSelectionRange(
        selectionStart + (select?.start ?? text.length),
        selectionStart + (select?.end ?? text.length),
      );
    });
  }

  function wrap(marker: string, placeholder: string) {
    replaceSelection((selected) => {
      const body = selected || placeholder;
      return {
        text: `${marker}${body}${marker}`,
        select: { start: marker.length, end: marker.length + body.length },
      };
    });
  }

  function prefixLines(prefix: string) {
    replaceSelection((selected) => {
      const text = (selected || "")
        .split("\n")
        .map((line) => (line.startsWith(prefix) ? line : prefix + line))
        .join("\n");
      return { text, select: { start: text.length, end: text.length } };
    });
  }

  function insertLink() {
    replaceSelection((selected) => {
      const text = `[${selected || "link text"}](https://)`;
      // Caret lands inside the URL so it can be typed straight away.
      return { text, select: { start: text.length - 1, end: text.length - 1 } };
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-0.5 border-b border-line px-2 py-1.5">
        <IconButton label="Bold" size="sm" onClick={() => wrap("**", "bold text")}>
          <BoldIcon size={15} />
        </IconButton>
        <IconButton label="Italic" size="sm" onClick={() => wrap("*", "italic text")}>
          <ItalicIcon size={15} />
        </IconButton>
        <IconButton label="Heading" size="sm" onClick={() => prefixLines("## ")}>
          <HeadingIcon size={15} />
        </IconButton>
        <IconButton label="Bullet list" size="sm" onClick={() => prefixLines("- ")}>
          <ListIcon size={15} />
        </IconButton>
        <IconButton label="Insert link" size="sm" onClick={insertLink}>
          <LinkIcon size={15} />
        </IconButton>
        <span className="ml-auto pr-1 text-xs text-ink-subtle">Markdown</span>
      </div>

      <textarea
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onScroll={(event) => {
          if (!onScroll) return;
          const node = event.currentTarget;
          const scrollable = node.scrollHeight - node.clientHeight;
          onScroll(scrollable > 0 ? node.scrollTop / scrollable : 0);
        }}
        onKeyDown={(event) => {
          if (!(event.metaKey || event.ctrlKey)) return;
          const key = event.key.toLowerCase();
          if (key === "b") {
            event.preventDefault();
            wrap("**", "bold text");
          } else if (key === "i") {
            event.preventDefault();
            wrap("*", "italic text");
          }
        }}
        spellCheck
        placeholder="Write your proposal in markdown…"
        aria-label="Proposal markdown"
        className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-subtle focus:outline-none"
      />
    </div>
  );
}
