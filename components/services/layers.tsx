import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/*
 * Satu bidang tanah pada tiga lapis peta. Semua lapis memakai kanvas 640 x 480
 * dan sudut bidang yang sama, jadi bisa ditumpuk (hero) maupun berdiri sendiri
 * (LayerPlate). Selalu di atas latar forest. `k` menebalkan garis saat lapis
 * diperkecil.
 */
type LayerProps = { k?: number };
type Corner = readonly [x: number, y: number];

const CORNERS: readonly Corner[] = [
  [112, 138],
  [352, 74],
  [540, 178],
  [482, 392],
  [186, 372],
];
const PARCEL = CORNERS.join(" ");
const ZONE = "M0 330C120 270 210 350 320 262S500 190 640 236";

const at = (ms: number) => ({ "--at": ms }) as CSSProperties;

function ParcelOutline({ k = 1 }: LayerProps) {
  return CORNERS.map((corner, i) => (
    <path
      key={i}
      className="parcel-line stroke-marker"
      style={at(i * 280)}
      d={`M${corner.join(" ")}L${CORNERS[(i + 1) % CORNERS.length].join(" ")}`}
      pathLength={1}
      strokeDasharray="1 1"
      strokeLinecap="round"
      strokeWidth={2.5 * k}
    />
  ));
}

/** Aturan: dua zona tata ruang yang melintasi bidang. */
export function LawLayer({ k = 1 }: LayerProps) {
  const id = useId();

  return (
    <>
      <defs>
        <pattern
          id={id}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0V16" className="stroke-white/35" strokeWidth={k} />
        </pattern>
      </defs>
      <path d={`${ZONE}V480H0Z`} className="fill-white/6" />
      <path d={`${ZONE}V480H0Z`} fill={`url(#${id})`} />
      <path
        d={ZONE}
        className="stroke-white/70"
        strokeWidth={1.5 * k}
        strokeDasharray={[10, 5, 2, 5].map((n) => n * k).join(" ")}
      />
      <polygon
        points={PARCEL}
        className="parcel-fade fill-marker/15"
        style={at(1600)}
      />
      <ParcelOutline k={k} />
    </>
  );
}

/** Sertipikat: bidang di antara bidang-bidang tetangga. */
export function TitleLayer({ k = 1 }: LayerProps) {
  return (
    <>
      <path
        className="stroke-white/45"
        strokeWidth={1.25 * k}
        d="M112 138L0 100M352 74L374 0M540 178L640 146M482 392L524 480M186 372L148 480M149 255L0 292M232 106L206 0M511 285L640 312M334 382L328 480"
      />
      <polygon
        points={PARCEL}
        className="parcel-fade fill-marker"
        style={at(1600)}
      />
      <ParcelOutline k={k} />
    </>
  );
}

/** Batas: kontur lahan, titik ukur di tiap sudut, dan premark. */
export function SurveyLayer({ k = 1 }: LayerProps) {
  return (
    <>
      <path
        className="stroke-white/30"
        strokeWidth={k}
        d="M0 60C130 10 220 90 350 40S560 20 640 70M0 140C120 90 240 190 360 130S540 110 640 160M0 230C110 180 230 290 350 220S540 220 640 250M0 320C130 270 230 370 360 310S530 310 640 340M0 410C120 370 250 450 370 400S540 400 640 430"
      />
      <path
        d="M564 396L612 444M612 396L564 444"
        className="stroke-premark"
        strokeWidth="11"
      />
      <ParcelOutline k={k} />
      {CORNERS.map(([cx, cy]) => (
        <circle
          key={cx}
          cx={cx}
          cy={cy}
          r={6 * k}
          className="fill-forest-950 stroke-marker"
          strokeWidth={2 * k}
        />
      ))}
    </>
  );
}

// Proyeksi miring dari kanvas lapis ke kanvas hero.
const A = 0.31;
const B = 0.165;
const ORIGIN_X = 158;
const project = ([x, y]: Corner, top: number) => [
  Math.round(ORIGIN_X + A * (x - y)),
  Math.round(top + B * (x + y)),
];

/** Dari bawah ke atas. */
const STACK = [
  { key: "survey", Layer: SurveyLayer, top: 232 },
  { key: "title", Layer: TitleLayer, top: 122 },
  { key: "law", Layer: LawLayer, top: 12 },
] as const;

/** Tumpukan tiga lapis untuk hero. Dekoratif; maknanya ada di judul halaman. */
export function LayerStack({
  labels,
  className,
}: {
  labels: Record<(typeof STACK)[number]["key"], string>;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 480 428"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto w-full overflow-visible", className)}
    >
      {STACK.map(({ key, Layer, top }, i) => {
        const [rx, ry] = project([640, 0], top);

        return (
          <g key={key}>
            {/* Tiap lapis naik dari posisi lapis terbawah ke tempatnya. */}
            <g
              className="enter"
              style={
                {
                  "--rise": `${STACK[0].top - top}px`,
                  "--delay": `${200 + i * 120}ms`,
                } as CSSProperties
              }
            >
              <g transform={`matrix(${A} ${B} ${-A} ${B} ${ORIGIN_X} ${top})`}>
                <rect
                  width="640"
                  height="480"
                  className="fill-forest-900/85 stroke-white/40"
                  strokeWidth="3"
                />
                <Layer k={2.6} />
              </g>
              <path
                d={`M${rx + 5} ${ry}H${rx + 24}`}
                className="stroke-white/50"
              />
              <text
                x={rx + 31}
                y={ry}
                dominantBaseline="central"
                className="fill-white"
                fontSize="17"
                fontWeight="500"
              >
                {labels[key]}
              </text>
            </g>
            {/* Garis tegak ke sudut yang sama pada lapis di atasnya */}
            {i < STACK.length - 1 && (
              <path
                className="enter stroke-marker/70"
                style={{ "--rise": "0px", "--delay": "900ms" } as CSSProperties}
                strokeDasharray="3 4"
                d={CORNERS.map((corner) => {
                  const [x, y] = project(corner, top);
                  return `M${x} ${y}V${project(corner, STACK[i + 1].top)[1]}`;
                }).join("")}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
