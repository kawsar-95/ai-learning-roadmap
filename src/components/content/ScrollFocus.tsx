"use client";

import { useEffect } from "react";

/**
 * An overflow of this many CSS px or less is the overhang of a glyph, and a
 * person cannot scroll it. axe uses the same limit in its rule
 * scrollable-region-focusable, so the page and the check agree.
 */
const SCROLLS_BY = 13;

/**
 * Gives the keyboard focus to the boxes that scroll sideways right now.
 *
 * A box that scrolls must take the keyboard focus, or a person who uses only
 * the keyboard cannot scroll it (WCAG 2.1.1). The tables, the code blocks, the
 * diagrams and the display math of the site have a fixed tabIndex, because
 * they are wider than their box at most widths. An inline formula is the
 * opposite case. It is narrower than its line almost always, and a static page
 * cannot know which formula is wider than its line at the width, the zoom and
 * the fonts of one reader. A tab stop on every formula would add hundreds of
 * stops to a lesson. So this sets tabindex 0 on the formulas that overflow and
 * takes it away again when they stop.
 *
 * `selector` is the same selector as the CSS rule that makes the box scroll
 * (`.lesson-prose :not(.katex-display) > .katex` in globals.css).
 */
export function ScrollFocus({ selector }: { selector: string }) {
  useEffect(() => {
    let alive = true;
    let frame = 0;

    const update = () => {
      frame = 0;
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (el.scrollWidth - el.clientWidth > SCROLLS_BY) {
          el.setAttribute("tabindex", "0");
          el.setAttribute("data-scroll-focus", "");
        } else if (el.hasAttribute("data-scroll-focus")) {
          // Only a tabindex that this component set is taken away.
          el.removeAttribute("tabindex");
          el.removeAttribute("data-scroll-focus");
        }
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    // The width of a formula depends on its font, and the KaTeX fonts load
    // after the first layout.
    void document.fonts?.ready.then(() => {
      if (alive) update();
    });
    window.addEventListener("resize", schedule);
    return () => {
      alive = false;
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [selector]);

  return null;
}
