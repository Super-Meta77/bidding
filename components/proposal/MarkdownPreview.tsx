"use client";

import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/cn";

/**
 * Rendered proposal. `rehype-sanitize` runs on the generated HTML so pasted
 * markup cannot inject anything into the page.
 */
export function MarkdownPreview({
  markdown,
  className,
}: {
  markdown: string;
  className?: string;
}) {
  if (!markdown.trim()) {
    return (
      <p className={cn("text-sm text-ink-subtle", className)}>
        Nothing here yet. Choose Edit and start writing your proposal.
      </p>
    );
  }

  return (
    <div className={cn("prose-upwork", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
