"use client";

import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";

export type ParcelPoint = readonly [x: number, y: number];

/** Titik T1 sampai T5 pada bidang gambar 640 x 480. */
const DEFAULT_POINTS: readonly ParcelPoint[] = [
  [112, 138],
  [352, 74],
  [540, 178],
  [482, 392],
  [186, 372],
];

/** Jarak antar titik pada garis waktu 2400 ms (lihat `.parcel` di globals.css). */
const STEP = 280;

const tones = {
  canvas: {
    line: "stroke-forest-700",
    area: "fill-forest-700/8",
    hatch: "stroke-forest-700/35",
    detail: "stroke-ink/30",
    node: "fill-canvas stroke-forest-700",
    dot: "fill-forest-700",
    label: "fill-ink stroke-canvas",
  },
  forest: {
    line: "stroke-marker",
    area: "fill-marker/12",
    hatch: "stroke-marker/45",
    detail: "stroke-white/40",
    node: "fill-forest-950 stroke-marker",
    dot: "fill-marker",
    label: "fill-white stroke-forest-950/70",
  },
};

const at = (ms: number) => ({ "--at": Math.round(ms) }) as CSSProperties;

/**
 * Bidang tanah yang digambar seperti gambar ukur: titik muncul berurutan, garis
 * batas tersambung, lalu arsiran memudar masuk. Dekoratif.
 *
 * - tanpa `progress`: berjalan sekali saat terlihat, atau sejak lukisan pertama
 *   dengan `trigger="load"` (CSS saja, untuk hero);
 * - dengan `progress` (0 sampai 1): berhenti di bagian itu.
 *
 * Tanpa JavaScript dan dengan reduced motion gambar tampil selesai, kecuali
 * `progress` yang dirender server kurang dari 1.
 */
export function ParcelDraw({
  progress,
  trigger = "view",
  tone = "canvas",
  points = DEFAULT_POINTS,
  detail = true,
  className,
}: {
  progress?: number;
  trigger?: "view" | "load";
  tone?: keyof typeof tones;
  /** Sudut bidang pada kanvas 640 x 480, searah jarum jam dari T1. */
  points?: readonly ParcelPoint[];
  /** Grid, arah utara, skala, dan garis diagonal. Matikan di atas foto. */
  detail?: boolean;
  className?: string;
}) {
  const id = useId();
  const controlled = progress !== undefined;
  const ref = useReveal<SVGSVGElement>(!controlled && trigger === "view");
  const t = tones[tone];

  const outline = points.map((p) => p.join(",")).join(" ");
  const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
  /** Titik sejauh `d` ke arah luar bidang dari sudut `p`. */
  const outward = ([x, y]: ParcelPoint, d: number): ParcelPoint => {
    const length = Math.hypot(x - cx, y - cy) || 1;
    return [
      Math.round(x + ((x - cx) / length) * d),
      Math.round(y + ((y - cy) / length) * d),
    ];
  };
  const closed = points.length * STEP + 200;

  return (
    <svg
      ref={ref}
      viewBox="0 0 640 480"
      fill="none"
      aria-hidden="true"
      data-reveal={
        controlled ? "scrub" : trigger === "load" ? "play" : undefined
      }
      style={
        controlled ? ({ "--progress": progress } as CSSProperties) : undefined
      }
      className={cn("parcel h-auto w-full overflow-visible", className)}
    >
      <defs>
        <pattern
          id={`${id}-arsir`}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V11" className={t.hatch} strokeWidth="1.2" />
        </pattern>
      </defs>

      {detail && (
        <g className={t.detail} strokeWidth="1">
          {/* Tanda silang grid peta */}
          <path
            d={[80, 240, 400, 560]
              .flatMap((x) =>
                [40, 160, 280, 400].map(
                  (y) => `M${x - 6} ${y}H${x + 6}M${x} ${y - 6}V${y + 6}`,
                ),
              )
              .join("")}
          />
          {/* Batas bidang tetangga */}
          <path
            className="parcel-fade"
            style={at(closed)}
            strokeDasharray="9 5 2 5"
            d={points
              .map((p) => `M${p.join(" ")}L${outward(p, 74).join(" ")}`)
              .join("")}
          />
        </g>
      )}

      <g className="parcel-fade" style={at(closed)}>
        <polygon points={outline} className={t.area} />
        <polygon points={outline} fill={`url(#${id}-arsir)`} />
      </g>

      {detail && (
        // Diagonal ukur dari T1, pengontrol bentuk bidang
        <path
          className={cn("parcel-fade", t.line)}
          style={at(closed)}
          strokeWidth="1"
          strokeDasharray="4 5"
          d={points
            .slice(2, -1)
            .map((p) => `M${points[0].join(" ")}L${p.join(" ")}`)
            .join("")}
        />
      )}

      {points.map((p, i) => (
        <path
          key={`garis-${i}`}
          className={cn("parcel-line", t.line)}
          style={at(i * STEP + 200)}
          d={`M${p.join(" ")}L${points[(i + 1) % points.length].join(" ")}`}
          pathLength={1}
          strokeDasharray="1 1"
          strokeWidth="2.5"
        />
      ))}

      {points.map((p, i) => {
        const [lx, ly] = outward(p, 27);
        return (
          <g key={`titik-${i}`}>
            <circle
              cx={p[0]}
              cy={p[1]}
              r="9"
              className={cn("parcel-ping", t.line)}
              style={at(i * STEP)}
              strokeWidth="1.5"
            />
            <g className="parcel-point" style={at(i * STEP)}>
              <circle
                cx={p[0]}
                cy={p[1]}
                r="7.5"
                className={t.node}
                strokeWidth="2"
              />
              <circle cx={p[0]} cy={p[1]} r="2.5" className={t.dot} />
            </g>
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn("parcel-fade font-mono", t.label)}
              style={{ ...at(i * STEP), paintOrder: "stroke" }}
              strokeWidth="4"
              strokeLinejoin="round"
              fontSize="17"
              fontWeight="500"
            >
              T{i + 1}
            </text>
          </g>
        );
      })}

      {detail && (
        <g>
          {/* Arah utara */}
          <path d="M604 20L613 58L604 50L595 58Z" className={t.dot} />
          <text
            x="604"
            y="76"
            textAnchor="middle"
            className={cn("font-mono", t.label)}
            style={{ paintOrder: "stroke" }}
            strokeWidth="3"
            fontSize="14"
          >
            U
          </text>
          {/* Batang skala */}
          <path
            d="M32 452H152V460H32ZM72 452V460M112 452V460"
            className={t.line}
            strokeWidth="1"
          />
          <path d="M32 452H72V460H32ZM112 452H152V460H112Z" className={t.dot} />
        </g>
      )}
    </svg>
  );
}
