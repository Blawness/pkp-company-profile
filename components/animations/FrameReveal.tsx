"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";

/**
 * Media reveal: the image rises and settles back from a slight push-in.
 * The frame itself must carry a size (an aspect ratio or a height).
 *
 * Deliberately transform-and-opacity only. An earlier version animated
 * `clip-path`, which most browsers do not composite — every frame repainted
 * the full-size image, which is what made the reveal stutter.
 */
export function FrameReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useReveal<HTMLDivElement>();

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div className="mv-frame absolute inset-0">{children}</div>
    </div>
  );
}
