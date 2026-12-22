import { useId } from "react";
import type { Block } from "@/lib/content-schema";
import { Inline } from "../Inline";

export function Table(block: Extract<Block, { type: "table" }>) {
  // A wide table scrolls sideways, so its box must take the keyboard focus
  // (WCAG 2.1.1), and a box that takes the focus needs a role and a name. The
  // column headers name it, in the language of the page.
  const base = useId();
  const headerIds = block.headers.map((_, i) => `${base}-h${i}`);
  return (
    <div
      role="region"
      tabIndex={0}
      aria-labelledby={headerIds.length > 0 ? headerIds.join(" ") : undefined}
      aria-label={headerIds.length > 0 ? undefined : "Table"}
      className="mt-4 mb-[22px] overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-raised)]"
    >
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {block.headers.map((header, i) => (
              <Inline
                key={i}
                as="th"
                id={headerIds[i]}
                html={header}
                className="border-b border-[var(--border)] bg-[var(--bg-raised-2)] px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text)]"
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r} className="[&:last-child>td]:border-b-0">
              {row.map((cell, c) => (
                <Inline
                  key={c}
                  as="td"
                  html={cell}
                  className="border-b border-[var(--border)] px-3.5 py-2.5 text-left align-top text-[var(--text-dim)]"
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
