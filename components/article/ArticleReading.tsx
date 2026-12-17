"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { ArticleHeading } from "./article-html";

const HEADER = 80;

/** Jalankan `onFrame` saat dipasang, lalu paling banyak sekali per bingkai gulir. */
function useScrollFrame(onFrame: () => void) {
  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        onFrame();
      });
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  });
}

/** Garis kuning di tepi bawah header: seberapa jauh isi artikel sudah dibaca. */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const bar = useRef<HTMLDivElement>(null);

  useScrollFrame(() => {
    const target = document.getElementById(targetId);
    if (!target || !bar.current) return;
    const { top, height } = target.getBoundingClientRect();
    const distance = Math.max(1, height - (window.innerHeight - HEADER));
    const progress = Math.min(1, Math.max(0, (HEADER - top) / distance));
    bar.current.style.transform = `scaleX(${progress})`;
  });

  return (
    <div
      ref={bar}
      aria-hidden="true"
      style={{ transform: "scaleX(0)" }}
      className="fixed inset-x-0 top-[77px] z-50 h-[3px] origin-left bg-marker"
    />
  );
}

/**
 * Daftar isi berbentuk garis ukur: tiap bagian satu titik, dan garis di antara
 * titik menebal sampai bagian yang sedang dibaca.
 */
export function ArticleToc({
  headings,
  className,
}: {
  headings: ArticleHeading[];
  className?: string;
}) {
  const [current, setCurrent] = useState(-1);

  useScrollFrame(() => {
    setCurrent(
      headings.findLastIndex(({ id }) => {
        const heading = document.getElementById(id);
        return heading && heading.getBoundingClientRect().top < HEADER + 80;
      }),
    );
  });

  return (
    <ol className={className}>
      {headings.map(({ id, text }, i) => (
        <li key={id} className="relative pb-1 pl-7">
          {i < headings.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute bottom-[-0.9rem] left-[5px] top-[1.15rem] w-0.5 transition-colors duration-300",
                i < current ? "bg-forest-700" : "bg-ink/15",
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "absolute left-0 top-[0.85rem] z-10 h-3 w-3 rounded-full border-2 transition-colors duration-300",
              i === current
                ? "border-forest-700 bg-marker"
                : i < current
                  ? "border-forest-700 bg-forest-700"
                  : "border-ink/30 bg-canvas",
            )}
          />
          <a
            href={`#${id}`}
            aria-current={i === current ? "true" : undefined}
            className={cn(
              "block py-2 text-sm leading-6 outline-none transition-colors hover:text-forest-700 focus-visible:underline focus-visible:underline-offset-4",
              i === current ? "font-semibold text-ink" : "text-ink-muted",
            )}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );
}
