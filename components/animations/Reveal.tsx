"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";

/**
 * Scroll-triggered reveal. Fires once, when the element is a little way into
 * the viewport. Anything already on screen when the page loads is left alone;
 * for an entrance above the fold use the CSS-only `.enter` class instead.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const ref = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={cn("mv-rise", className)}
      style={
        { "--delay": `${delay * 1000}ms`, "--rise": `${y}px` } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
