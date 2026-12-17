"use client";

import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";

type Tag = "h1" | "h2" | "h3" | "div";

/**
 * Headline whose words rise from behind a mask.
 *
 * Two details carry the typography, and both were wrong the first time:
 *
 * - The gap between words is a real text node *between* the masks. Put inside
 *   an inline-block, a trailing space is stripped by CSS white-space handling
 *   and whatever survives gets clipped, so word gaps collapse at random.
 * - The mask carries `pb-[0.2em]` with a matching `-mb-[0.2em]`. Without that
 *   slack the box is shorter than the face's descenders and shears the tails
 *   off g, y, p and j. The negative margin keeps the baseline where it was.
 *
 * The resting word must therefore start further down than 100% — 130% clears
 * the padded box so no ascender peeks through before the animation runs.
 *
 * `trigger="mount"` is for headlines above the fold: a CSS keyframe that starts
 * with the first paint and needs no JavaScript. "view" is for everything below.
 *
 * The scroll trigger lives on the heading, never on the words. An observed
 * element's intersection rect is clipped by its ancestors' overflow, so a word
 * parked at 130% inside `overflow-hidden` could never report itself in view.
 */
export function MaskedText({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  trigger = "view",
}: {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  trigger?: "view" | "mount";
}) {
  const ref = useReveal<HTMLHeadingElement>(trigger === "view");

  return (
    <Tag ref={ref} className={className}>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 ? " " : null}
          <span
            data-word
            className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom"
          >
            <span
              className={cn(
                "inline-block",
                trigger === "mount" && "enter-word",
              )}
              style={
                {
                  "--delay": `${(delay + i * 0.045) * 1000}ms`,
                } as CSSProperties
              }
            >
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
