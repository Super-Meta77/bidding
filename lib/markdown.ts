/**
 * Flattens markdown to plain text for places that show a summary rather than a
 * rendered document: the applicant card's cover-letter line and the sidebar
 * snippets. Deliberately a lightweight regex pass — it never renders HTML, so
 * it does not need a real parser.
 */
export function stripMarkdown(md: string): string {
  return (
    md
      // fenced code blocks -> drop entirely
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/~~~[\s\S]*?~~~/g, " ")
      // images -> alt text
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      // links -> label
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      // inline code, emphasis, strikethrough markers
      .replace(/`([^`]*)`/g, "$1")
      .replace(/(\*\*\*|\*\*|\*|___|__|_|~~)/g, "")
      // leading block markers: headings, quotes, list bullets, numbers
      .replace(/^[ \t]*#{1,6}[ \t]+/gm, "")
      .replace(/^[ \t]*>[ \t]?/gm, "")
      .replace(/^[ \t]*[-*+][ \t]+/gm, "")
      .replace(/^[ \t]*\d+\.[ \t]+/gm, "")
      // horizontal rules
      .replace(/^[ \t]*([-*_])(?:[ \t]*\1){2,}[ \t]*$/gm, " ")
      // Table delimiter rows (|---|:--:|) go, but inline pipes stay: Upwork
      // proposals and headlines lean on "A | B | C" constantly, and the
      // applicant card has to show it the way the client sees it.
      .replace(/^[ \t]*\|?[ \t]*:?-{2,}:?[ \t]*(?:\|[ \t]*:?-{2,}:?[ \t]*)*\|?[ \t]*$/gm, " ")
      // leading and trailing pipes of a real table row
      .replace(/^[ \t]*\|/gm, "")
      .replace(/\|[ \t]*$/gm, "")
      // stray html
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Cuts at a word boundary and appends an ellipsis when it actually cut. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** One-line preview of a proposal, for sidebar rows. */
export function snippetOf(md: string, max = 90): string {
  return truncate(stripMarkdown(md), max);
}
