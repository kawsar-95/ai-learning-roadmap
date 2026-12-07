import type { Block } from "@/lib/content-schema";

/**
 * An html block. content-schema.ts limits its string to the inline allowlist
 * (no script, no event handler, http(s) links only), so the string is safe to
 * render as markup.
 */
export function RawHtml(block: Extract<Block, { type: "html" }>) {
  return <div data-fallback dangerouslySetInnerHTML={{ __html: block.html }} />;
}
