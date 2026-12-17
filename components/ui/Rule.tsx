"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";

/**
 * Hairline separator. On scroll it draws itself from the left rather than
 * simply appearing, which is what makes a section feel deliberate.
 * Inside `Section tone="forest"` it switches to the light colours by itself;
 * `tone="light"` forces them over a photo.
 */
export function Rule({
  tone = "ink",
  accent = false,
  className,
}: {
  tone?: "ink" | "light";
  accent?: boolean;
  className?: string;
}) {
  const ref = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("relative h-px w-full border-hairline", className)}
    >
      <span
        className={cn(
          "mv-line absolute inset-0 block origin-left",
          tone === "light"
            ? "bg-white/20"
            : "bg-hairline [[data-tone=forest]_&]:bg-white/20",
        )}
      />
      {accent && (
        <span
          className={cn(
            "mv-line absolute inset-y-0 left-0 block w-16 origin-left",
            tone === "light"
              ? "bg-marker"
              : "bg-brass [[data-tone=forest]_&]:bg-marker",
          )}
          style={{ "--delay": "180ms" } as CSSProperties}
        />
      )}
    </div>
  );
}
