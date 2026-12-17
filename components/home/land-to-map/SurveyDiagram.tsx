"use client";

import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { useReveal } from "@/components/animations/useReveal";
import {
  AREA,
  CONTOURS,
  CONTROLS,
  FLIGHT,
  NEIGHBOURS,
  PARCEL,
  type Point,
} from "@/components/home/land-to-map/geometry";
import s from "@/components/home/land-to-map/SurveyDiagram.module.css";

const at = (start: number, duration?: number) =>
  ({ "--at": +start.toFixed(3), "--d": duration }) as CSSProperties;

const poly = (points: readonly Point[]) =>
  points.map((p) => p.join(",")).join(" ");

const ring = (i: number) => (i + 1) % PARCEL.length;

/** Petak kebun di sekeliling bidang; batasnya sama dengan bidang tetangga. */
const PLOTS: readonly (readonly Point[])[] = [
  [PARCEL[0], PARCEL[1], NEIGHBOURS[1], AREA[1], NEIGHBOURS[0]],
  [PARCEL[1], PARCEL[2], NEIGHBOURS[2], AREA[3], AREA[2], NEIGHBOURS[1]],
  [PARCEL[2], PARCEL[3], NEIGHBOURS[3], AREA[4], NEIGHBOURS[2]],
  [PARCEL[3], PARCEL[4], NEIGHBOURS[4], AREA[6], AREA[5], NEIGHBOURS[3]],
  [PARCEL[4], PARCEL[0], NEIGHBOURS[0], AREA[0], AREA[7], NEIGHBOURS[4]],
  PARCEL,
];
const ROW_ANGLES = [64, -28, 12, 78, -8, 42];

/** Bidikan foto 130 x 130 dengan jarak 95 x 100, jadi tepinya bertampalan. */
const SHOTS = [130, 230, 330, 430].flatMap((y, lane) =>
  [110, 205, 300, 395, 490].map((x, i) => ({
    x: x - 65,
    y: y - 65,
    order: lane * 5 + (lane % 2 ? 4 - i : i),
  })),
);

const SATELLITES: readonly Point[] = [
  [40, 40],
  [560, 36],
  [564, 522],
  [36, 520],
];

const X_MARK = "M-9 -9L9 9M9 -9L-9 9";

const label = "font-mono text-[21px] font-medium sm:text-[15px]";
const halo = {
  paintOrder: "stroke",
  strokeWidth: 4,
  strokeLinejoin: "round",
} as const;

/**
 * Lahan yang berubah menjadi peta, tahap demi tahap. Dekoratif: maknanya ada
 * di teks dan keterangan tahap.
 *
 * - `stage` saja: keadaan akhir tahap itu; bagian barunya bergerak sekali saat
 *   terlihat.
 * - `scrubRef`: seluruh enam tahap, posisinya diatur lewat `--t` (0 sampai 6).
 */
export function SurveyDiagram({
  stage = 6,
  scrubRef,
  className,
}: {
  stage?: number;
  scrubRef?: Ref<SVGSVGElement>;
  className?: string;
}) {
  const id = useId();
  const scrub = scrubRef !== undefined;
  const revealRef = useReveal<SVGSVGElement>(!scrub);

  /** Lapisan dari tahap `from` sampai `until`; setelah itu memudar keluar. */
  const layer = (from: number, until: number, children: ReactNode) => {
    if (!scrub) return stage >= from && stage <= until && <g>{children}</g>;
    return (
      <g className={until < 6 ? s.out : undefined} style={at(until, 0.2)}>
        {children}
      </g>
    );
  };

  return (
    <svg
      ref={scrubRef ?? revealRef}
      viewBox="0 0 600 560"
      fill="none"
      aria-hidden="true"
      data-reveal={scrub ? "scrub" : undefined}
      style={{ "--t": scrub ? 0 : stage - 1 } as CSSProperties}
      className={cn(s.diagram, "block h-auto w-full", className)}
    >
      <defs>
        <path id={`${id}-kontur`} d={CONTOURS} />
        {ROW_ANGLES.map((angle, i) => (
          <pattern
            key={angle}
            id={`${id}-baris-${i}`}
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${angle})`}
          >
            <path d="M0 0V9" className="stroke-white/25" strokeWidth="2" />
          </pattern>
        ))}
        <pattern
          id={`${id}-arsir`}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path
            d="M0 0V11"
            className="stroke-forest-700/35"
            strokeWidth="1.2"
          />
        </pattern>
        <clipPath id={`${id}-lembar`}>
          <rect
            className={s.wipe}
            style={at(5.1, 0.8)}
            width="600"
            height="560"
          />
        </clipPath>
      </defs>

      <rect width="600" height="560" className="fill-forest-900" />

      {/* Petak lahan baru terlihat setelah dipotret dari udara */}
      {layer(
        4,
        6,
        PLOTS.map((plot, i) => (
          <g key={i} className={s.fade} style={at(3.15 + i * 0.1)}>
            <polygon
              points={poly(plot)}
              className={i % 2 ? "fill-forest-700/55" : "fill-forest-700/90"}
            />
            <polygon points={poly(plot)} fill={`url(#${id}-baris-${i})`} />
          </g>
        )),
      )}

      <use href={`#${id}-kontur`} className="stroke-white/16" />

      {AREA.map((p, i) => (
        <path
          key={i}
          className={cn(s.fade, "stroke-white/80")}
          style={at(0.05 + i * 0.05, 0.15)}
          d={`M${p.join(" ")}L${AREA[(i + 1) % AREA.length].join(" ")}`}
          strokeWidth="2"
          strokeDasharray="9 7"
        />
      ))}

      {layer(
        3,
        3,
        <>
          {SATELLITES.map(([x, y], i) => (
            <g key={i}>
              <g className={s.fade} style={at(2.05 + i * 0.05)}>
                <g transform={`translate(${x} ${y}) rotate(-35)`}>
                  <rect
                    x="-5"
                    y="-6"
                    width="10"
                    height="12"
                    className="fill-white"
                  />
                  <path
                    d="M-20 -5H-8V5H-20ZM8 -5H20V5H8ZM-14 -5V5M14 -5V5M-8 0H8"
                    className="stroke-white"
                    strokeWidth="1.5"
                  />
                </g>
              </g>
              <path
                className={cn(s.fade, "stroke-white/60")}
                style={at(2.2 + i * 0.05, 0.3)}
                d={`M${x + (300 - x) * 0.12} ${y + (272 - y) * 0.12}L${x + (300 - x) * 0.88} ${y + (272 - y) * 0.88}`}
                strokeDasharray="2 6"
                strokeWidth="1.5"
              />
            </g>
          ))}
          {CONTROLS.map(({ at: [cx, cy] }, i) => (
            <g key={i} className={s.pop} style={at(2.3 + i * 0.06)}>
              <circle cx={cx} cy={cy} r="21" className="stroke-white/70" />
              <circle cx={cx} cy={cy} r="29" className="stroke-white/35" />
            </g>
          ))}
        </>,
      )}

      {layer(
        4,
        4,
        <>
          {SHOTS.map(({ x, y, order }) => (
            <rect
              key={order}
              x={x}
              y={y}
              width="130"
              height="130"
              className={cn(s.fade, "fill-white/6 stroke-white/30")}
              style={at(3.1 + order * 0.035, 0.12)}
            />
          ))}
          <path
            d={FLIGHT}
            className={cn(s.draw, "stroke-marker")}
            style={at(3.1, 0.72)}
            pathLength={1}
            strokeDasharray="1 1"
            strokeWidth="3"
          />
        </>,
      )}

      {CONTROLS.map((c, i) => {
        const check = i > 5;
        return (
          <g key={c.label} transform={`translate(${c.at.join(" ")})`}>
            <g className={s.pop} style={at(0.45 + i * 0.045, 0.15)}>
              {check && (
                <circle r="15" className="stroke-white" strokeWidth="1.5" />
              )}
              {check ? (
                <circle r="3" className="fill-white" />
              ) : (
                <path d={X_MARK} className="stroke-white" strokeWidth="2" />
              )}
            </g>
            {(scrub || stage > 1) && (
              <g className={s.pop} style={at(1.1 + i * 0.07, 0.2)}>
                <g transform={check ? "scale(.8)" : undefined}>
                  <path d={X_MARK} className="stroke-canvas" strokeWidth="10" />
                  <path d={X_MARK} className="stroke-premark" strokeWidth="7" />
                </g>
              </g>
            )}
            {layer(
              1,
              3,
              <text
                x={c.text[0]}
                y={c.text[1]}
                textAnchor={c.end ? "end" : undefined}
                dominantBaseline="central"
                className={cn(s.fade, label, "fill-white stroke-forest-900")}
                style={{ ...at(0.5 + i * 0.045, 0.15), ...halo }}
              >
                {c.label}
              </text>,
            )}
          </g>
        );
      })}

      {layer(
        4,
        4,
        <g className={s.fade} style={at(3.04, 0.06)}>
          <g className={s.fly} style={at(3.1, 0.72)}>
            <path
              d="M-11 -11L11 11M11 -11L-11 11"
              className="stroke-white"
              strokeWidth="3"
            />
            <rect x="-6" y="-6" width="12" height="12" className="fill-white" />
            {[-13, 13].flatMap((x) =>
              [-13, 13].map((y) => (
                <circle
                  key={`${x} ${y}`}
                  cx={x}
                  cy={y}
                  r="8"
                  className="fill-forest-950/60 stroke-white"
                  strokeWidth="2"
                />
              )),
            )}
          </g>
        </g>,
      )}

      {layer(
        5,
        6,
        <>
          <polygon
            points={poly(PARCEL)}
            className={cn(s.fade, "fill-marker/20")}
            style={at(4.75, 0.2)}
          />
          {PARCEL.map((p, i) => (
            <path
              key={i}
              d={`M${p.join(" ")}L${PARCEL[ring(i)].join(" ")}`}
              className={cn(s.draw, "stroke-marker")}
              style={at(4.15 + i * 0.12, 0.12)}
              pathLength={1}
              strokeDasharray="1 1"
              strokeWidth="3.5"
            />
          ))}
          <Corners tone="land" start={4.1} />
        </>,
      )}

      {layer(
        6,
        6,
        <>
          <g clipPath={`url(#${id}-lembar)`}>
            <MapSheet id={id} />
          </g>
          <path
            d="M0 0V560"
            className={cn(s.scan, "stroke-marker")}
            style={at(5.1, 0.8)}
            strokeWidth="4"
          />
        </>,
      )}
    </svg>
  );
}

function Corners({ tone, start }: { tone: "land" | "map"; start?: number }) {
  const land = tone === "land";
  // Di antara garis batas dan garis bidang tetangga, supaya tidak tertimpa.
  const offsets: readonly Point[] = [
    [-27, -4],
    [-18, -21],
    [22, -20],
    [28, 5],
    [2, 28],
  ];
  return PARCEL.map(([x, y], i) => {
    const time = start === undefined ? undefined : at(start + i * 0.12, 0.18);
    return (
      <g key={i}>
        {land && (
          <circle
            cx={x}
            cy={y}
            r="10"
            className={cn(s.ping, "stroke-marker")}
            style={time}
            strokeWidth="1.5"
          />
        )}
        <g className={land ? s.pop : undefined} style={time}>
          <circle
            cx={x}
            cy={y}
            r="8.5"
            className={
              land
                ? "fill-forest-950 stroke-marker"
                : "fill-paper stroke-forest-700"
            }
            strokeWidth="2.5"
          />
          <circle
            cx={x}
            cy={y}
            r="3"
            className={land ? "fill-marker" : "fill-forest-700"}
          />
        </g>
        <text
          x={x + offsets[i][0]}
          y={y + offsets[i][1]}
          textAnchor="middle"
          dominantBaseline="central"
          className={cn(
            land && s.fade,
            label,
            land ? "fill-white stroke-forest-900" : "fill-ink stroke-paper",
          )}
          style={{ ...time, ...halo }}
        >
          T{i + 1}
        </text>
      </g>
    );
  });
}

/** Lembar peta dengan bidang yang sama persis letaknya dengan di lahan. */
function MapSheet({ id }: { id: string }) {
  return (
    <>
      <rect width="600" height="560" className="fill-paper" />
      <use href={`#${id}-kontur`} className="stroke-brass/30" />
      <path
        className="stroke-ink/35"
        d={[60, 180, 300, 420, 540]
          .flatMap((x) =>
            [40, 160, 280, 400, 520].map(
              (y) => `M${x - 6} ${y}H${x + 6}M${x} ${y - 6}V${y + 6}`,
            ),
          )
          .join("")}
      />
      <path
        d={PARCEL.map(
          (p, i) => `M${p.join(" ")}L${NEIGHBOURS[i].join(" ")}`,
        ).join("")}
        className="stroke-ink/45"
        strokeWidth="1.25"
        strokeDasharray="10 5 2 5"
      />
      <polygon
        points={poly(AREA)}
        className="stroke-ink/45"
        strokeWidth="1.25"
      />
      {CONTROLS.map(({ label: name, at: [x, y] }) => (
        <path
          key={name}
          d={X_MARK}
          transform={`translate(${x} ${y}) scale(.6)`}
          className="stroke-premark"
          strokeWidth="5"
        />
      ))}
      <polygon points={poly(PARCEL)} className="fill-paper" />
      <polygon points={poly(PARCEL)} className="fill-forest-700/10" />
      <polygon points={poly(PARCEL)} fill={`url(#${id}-arsir)`} />
      <polygon
        points={poly(PARCEL)}
        className="stroke-forest-700"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <Corners tone="map" />
      <text
        x="316"
        y="276"
        textAnchor="middle"
        dominantBaseline="central"
        className={cn(label, "fill-ink stroke-paper")}
        style={{ ...halo, strokeWidth: 10 }}
      >
        Bidang tanah
      </text>
      {/* Tepi lembar yang kosong, garis tepi, arah utara, batang skala */}
      <path d="M7 7H593V553H7Z" className="stroke-paper" strokeWidth="14" />
      <path d="M.5 .5H599.5V559.5H.5Z" className="stroke-ink/20" />
      <path d="M14 14H586V546H14Z" className="stroke-ink" strokeWidth="1.5" />
      <path d="M548 40L561 86L548 76L535 86Z" className="fill-ink" />
      <text
        x="548"
        y="104"
        textAnchor="middle"
        dominantBaseline="central"
        className={cn(label, "fill-ink")}
      >
        U
      </text>
      <path
        d="M422 512H562V522H422ZM457 512V522M492 512V522M527 512V522"
        className="stroke-ink"
      />
      <path
        d="M422 512H457V522H422ZM492 512H527V522H492Z"
        className="fill-ink"
      />
    </>
  );
}
