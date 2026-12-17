import { useId } from "react";
import { cn } from "@/lib/cn";
import { ContourField } from "@/components/survey/ContourField";

type Point = [number, number];
type Lot = { corners: Point[]; center: Point };

const WIDTH = 800;
const HEIGHT = 500;

type Motif = "sertipikat" | "jual-beli" | "pengukuran" | "regulasi" | "pajak";

const motifByCategory: Record<string, Motif> = {
  "Sertipikat & Hak": "sertipikat",
  "Jual Beli Tanah": "jual-beli",
  "Pengukuran & Batas": "pengukuran",
  Regulasi: "regulasi",
  "Pajak & Biaya": "pajak",
};

/** Angka acak 0–1 yang selalu sama untuk slug yang sama. */
function randomFrom(seed: string) {
  let state = 2166136261;
  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Petak bidang seperti peta pendaftaran: blok memanjang dipisah jalan, tiap blok
 * berisi dua deret kavling yang saling membelakangi. Seluruhnya diputar dan
 * sedikit dilengkungkan supaya tidak terbaca sebagai tabel.
 */
function buildLots(random: () => number): Lot[] {
  const angle = (random() - 0.5) * 0.7;
  const phase = random() * 6;
  const place = (u: number, v: number): Point => {
    const x = u + 20 * Math.sin(v / 170 + phase) - WIDTH / 2;
    const y = v + 24 * Math.sin(u / 230 + phase) - HEIGHT / 2;
    return [
      Math.round(x * Math.cos(angle) - y * Math.sin(angle) + WIDTH / 2),
      Math.round(x * Math.sin(angle) + y * Math.cos(angle) + HEIGHT / 2),
    ];
  };

  const lots: Lot[] = [];
  const crossRoad = 180 + random() * 420;
  for (let top = -260 + random() * 90; top < HEIGHT + 220;) {
    const depth = 92 + random() * 34;
    for (const row of [top, top + depth]) {
      for (let left = -220; left < WIDTH + 220;) {
        let right = left + 62 + random() * 74;
        // Jalan melintang memotong kedua deret di tempat yang sama.
        const meetsRoad = left < crossRoad && right > crossRoad - 40;
        if (meetsRoad) right = crossRoad;
        const corners = [
          place(left, row),
          place(right, row),
          place(right, row + depth),
          place(left, row + depth),
        ];
        lots.push({
          corners,
          center: [
            corners.reduce((sum, c) => sum + c[0], 0) / 4,
            corners.reduce((sum, c) => sum + c[1], 0) / 4,
          ],
        });
        left = meetsRoad ? right + 26 : right;
      }
    }
    top += depth * 2 + 26;
  }
  return lots.filter(
    ({ center: [x, y] }) =>
      x > -90 && x < WIDTH + 90 && y > -90 && y < HEIGHT + 90,
  );
}

const toPath = (lots: Lot[]) =>
  lots
    .map(({ corners }) => `M${corners.map((c) => c.join(" ")).join("L")}Z`)
    .join("");

/** Perbesar bidang dari pusatnya; dipakai motif pengukuran. */
const scaled = ({ corners, center }: Lot, factor: number, to: Point): Point[] =>
  corners.map(([x, y]) => [
    Math.round(to[0] + (x - center[0]) * factor),
    Math.round(to[1] + (y - center[1]) * factor),
  ]);

/**
 * Sampul artikel yang digambar dari kode. Slug menentukan susunan bidangnya,
 * kategori menentukan motif dan warnanya. Mengisi induk yang sudah berukuran.
 */
export function ArticleCover({
  slug,
  category,
  className,
}: {
  slug: string;
  category?: string | null;
  className?: string;
}) {
  const id = useId();
  const random = randomFrom(slug);
  const motif = motifByCategory[category ?? ""] ?? "sertipikat";
  const lots = buildLots(random);

  const target: Point = [300 + random() * 200, 215 + random() * 70];
  const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const nearest = [...lots].sort(
    (a, b) => distance(a.center, target) - distance(b.center, target),
  );
  const [focal, neighbour] = nearest;

  const dark = motif === "sertipikat" || motif === "pengukuran";

  const nodes = (corners: Point[], className: string, r = 6) =>
    corners.map(([x, y], i) => (
      <circle
        key={i}
        cx={x}
        cy={y}
        r={r}
        strokeWidth="2.5"
        className={className}
      />
    ));

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate h-full w-full overflow-hidden",
        motif === "sertipikat" && "bg-forest-900",
        motif === "pengukuran" && "bg-forest-900",
        motif === "jual-beli" && "bg-[#efebe0]",
        motif === "regulasi" && "bg-[#e6ebe4]",
        motif === "pajak" && "bg-canvas",
        className,
      )}
    >
      <ContourField
        tone={dark ? "forest" : "canvas"}
        className={cn(motif === "pengukuran" && "bg-white/30")}
      />
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        strokeLinejoin="round"
        className="h-full w-full"
      >
        <defs>
          {[45, -45, 90].map((angle, i) => (
            <pattern
              key={angle}
              id={`${id}-${i}`}
              width={i === 2 ? 8 : 10}
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform={`rotate(${angle})`}
            >
              <path
                d="M0 0V10"
                strokeWidth={i === 0 ? 3 : 2}
                className={
                  motif === "jual-beli"
                    ? "stroke-brass"
                    : "stroke-forest-700/60"
                }
              />
            </pattern>
          ))}
        </defs>

        {motif === "sertipikat" && (
          <>
            <path
              d={toPath(lots)}
              strokeWidth="1.25"
              className="stroke-white/35"
            />
            <path
              d={toPath([focal])}
              strokeWidth="3"
              className="fill-marker stroke-marker"
            />
            {nodes(focal.corners, "fill-forest-950 stroke-marker")}
          </>
        )}

        {motif === "jual-beli" && (
          <>
            <path
              d={toPath(lots)}
              strokeWidth="1.25"
              className="stroke-ink/35"
            />
            <path
              d={toPath([neighbour])}
              strokeWidth="3"
              fill={`url(#${id}-0)`}
              className="stroke-brass"
            />
            <path
              d={toPath([focal])}
              strokeWidth="3"
              className="fill-forest-700 stroke-forest-700"
            />
            {nodes(focal.corners, "fill-canvas stroke-forest-700")}
          </>
        )}

        {motif === "regulasi" && (
          <>
            {[0, 1, 2].map((zone) => (
              <path
                key={zone}
                d={toPath(
                  lots.filter(
                    ({ center }) =>
                      Math.floor((center[0] + center[1] * 0.8) / 190 + 9) %
                        4 ===
                      zone,
                  ),
                )}
                fill={`url(#${id}-${zone})`}
              />
            ))}
            <path
              d={toPath(lots)}
              strokeWidth="1.5"
              className="stroke-forest-900/70"
            />
            <path
              d={toPath([focal])}
              strokeWidth="4"
              className="fill-marker stroke-forest-950"
            />
          </>
        )}

        {motif === "pajak" && (
          <>
            {[
              "fill-forest-700/10",
              "fill-forest-700/30",
              "fill-forest-700/60",
              "fill-forest-900",
            ].map((fill, level) => (
              <path
                key={fill}
                d={toPath(
                  lots.filter(({ center }) => {
                    const reach = distance(center, target) / 130;
                    return Math.max(0, 3 - Math.floor(reach)) === level;
                  }),
                )}
                className={fill}
              />
            ))}
            <path d={toPath(lots)} strokeWidth="2" className="stroke-canvas" />
            <path d={toPath([focal])} className="fill-marker" />
          </>
        )}

        {motif === "pengukuran" && <Measured focal={focal} target={target} />}
      </svg>
    </div>
  );
}

function Measured({ focal, target }: { focal: Lot; target: Point }) {
  const corners = scaled(focal, 2.3, target);
  const [a, b, c, d] = corners;
  const line = (points: Point[]) =>
    `M${points.map((p) => p.join(" ")).join("L")}`;
  // Antara 25% dan 75% lebar, supaya utuh saat sampul dipotong mendekati persegi.
  const [px, py] = [target[0] > 400 ? 240 : 560, 420];

  return (
    <>
      <path d={`${line(corners)}Z`} className="fill-marker/15" />
      <path
        d={line([a, c]) + line([b, d])}
        strokeWidth="1.5"
        strokeDasharray="5 6"
        className="stroke-marker"
      />
      <path
        d={`${line(corners)}Z`}
        strokeWidth="3.5"
        className="stroke-marker"
      />
      {corners.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r="9"
            strokeWidth="3"
            className="fill-forest-950 stroke-marker"
          />
          <circle cx={x} cy={y} r="3" className="fill-marker" />
        </g>
      ))}
      {/* Premark silang */}
      <path
        transform={`rotate(18 ${px} ${py})`}
        d={`M${px - 40} ${py}H${px + 40}M${px} ${py - 40}V${py + 40}`}
        strokeWidth="18"
        className="stroke-premark"
      />
    </>
  );
}
