"use client";

import type { CSSProperties } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { useReveal } from "@/components/animations/useReveal";

/** Tinggi tiap titik pada jalur ukur, dalam px. */
const HEIGHTS = [44, 12, 56, 20, 36];

/** Tahapan berurutan sebagai jalur titik ukur: mendatar di desktop, tegak di HP. */
export function ProcessTrack({
  title,
  steps,
}: {
  title: string;
  steps: string[];
}) {
  const ref = useReveal<HTMLDivElement>();
  const height = (i: number) => HEIGHTS[i % HEIGHTS.length];

  return (
    <div>
      <h3 className="font-display text-2xl">{title}</h3>
      <div className="relative mt-8">
        <div ref={ref} className="absolute inset-x-0 top-0 max-lg:hidden">
          <svg
            viewBox={`0 0 ${steps.length * 100} 68`}
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            className="mv-line block h-[68px] w-full origin-left"
          >
            <polyline
              points={steps
                .map((_, i) => `${i * 100 + 5},${height(i)}`)
                .join(" ")}
              className="stroke-forest-700"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <ol className="lg:flex">
          {steps.map((step, i) => (
            <li
              key={step}
              className="relative pb-7 pl-10 last:pb-0 lg:flex-1 lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-[88px]"
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-[9px] top-3 w-0.5 bg-forest-700 lg:hidden"
                />
              )}
              <span
                aria-hidden
                className="absolute left-0 top-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-forest-700 bg-canvas lg:left-[calc(5%-10px)] lg:top-(--y)"
                style={{ "--y": `${height(i) - 10}px` } as CSSProperties}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-forest-700" />
              </span>
              <Reveal y={12} delay={i * 0.08}>
                <span
                  aria-hidden
                  className="block font-mono text-sm font-medium leading-6 text-brass-ink"
                >
                  T{i + 1}
                </span>
                <p className="mt-1 leading-7 lg:max-w-[20ch]">{step}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
