import type { CSSProperties, ReactNode } from "react";
import type { SituationId } from "@/lib/data/situations";

const at = (ms: number) => ({ "--at": ms }) as CSSProperties;

const PARCEL = "M70 62L190 36L258 98L226 182L90 172Z";
const CORNERS = [
  [70, 62],
  [190, 36],
  [258, 98],
  [226, 182],
  [90, 172],
];

function Outline() {
  return (
    <path
      d={PARCEL}
      pathLength={1}
      strokeDasharray="1 1"
      strokeWidth="2"
      className="parcel-line stroke-marker"
      style={at(100)}
    />
  );
}

function Nodes() {
  return CORNERS.map(([x, y], i) => (
    <circle
      key={i}
      cx={x}
      cy={y}
      r="4.5"
      strokeWidth="1.75"
      className="parcel-point fill-forest-950 stroke-marker"
      style={at(i * 70)}
    />
  ));
}

function Label({
  x,
  y,
  children,
}: {
  x: number;
  y: number;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize="15"
      textAnchor="middle"
      className="parcel-fade fill-white font-mono"
      style={at(450)}
    >
      {children}
    </text>
  );
}

const sketches: Record<SituationId, ReactNode> = {
  // Bidang tetangga sudah terpetakan, yang di tengah belum.
  "belum-bersertifikat": (
    <>
      <path
        d="M70 62L58 8M190 36L200 4M258 98L316 84M226 182L246 216M90 172L72 214M70 62L4 78"
        strokeWidth="1.25"
        className="stroke-white/50"
      />
      <path
        d={PARCEL}
        strokeWidth="2"
        strokeDasharray="7 6"
        className="parcel-fade stroke-marker"
        style={at(150)}
      />
      <Label x={164} y={106}>
        belum
      </Label>
      <Label x={164} y={126}>
        terdaftar
      </Label>
    </>
  ),
  // Batas di lapangan dan di dokumen tidak berimpit.
  "batas-tidak-jelas": (
    <>
      <path
        d="M190 36L258 98L226 182L182 178L206 106L160 43Z"
        className="parcel-fade fill-marker/25"
        style={at(500)}
      />
      <Outline />
      <path
        d="M160 43L206 106L182 178"
        strokeWidth="2"
        strokeDasharray="6 5"
        className="parcel-fade stroke-white"
        style={at(350)}
      />
      <Nodes />
      <Label x={160} y={116}>
        pagar
      </Label>
      <Label x={284} y={148}>
        dokumen
      </Label>
    </>
  ),
  // Yang dicocokkan sebelum membeli.
  "mau-beli": (
    <>
      <path d={PARCEL} className="parcel-fade fill-marker/20" style={at(450)} />
      <path
        d="M4 196L316 226M4 178L90 186L316 208"
        strokeWidth="1.25"
        className="stroke-white/50"
      />
      <Outline />
      <Nodes />
      <Label x={164} y={90}>
        pemilik
      </Label>
      <Label x={164} y={112}>
        catatan hak
      </Label>
      <Label x={164} y={134}>
        batas
      </Label>
    </>
  ),
  // Satu bidang, dua nama.
  "nama-berbeda": (
    <>
      <path d={PARCEL} className="parcel-fade fill-marker/10" style={at(450)} />
      <Outline />
      <Nodes />
      <g className="parcel-fade" style={at(300)} strokeWidth="1.25">
        <path
          d="M96 80H204V104H96Z"
          className="fill-forest-950 stroke-white/70"
        />
        <path
          d="M116 120H224V144H116Z"
          className="fill-forest-950 stroke-marker"
        />
      </g>
      <Label x={150} y={96}>
        sertipikat
      </Label>
      <Label x={170} y={136}>
        KTP
      </Label>
    </>
  ),
  // Keliling bidang sebagai masa berlaku: sebagian besar sudah terpakai.
  "hgb-habis": (
    <>
      <path
        d={PARCEL}
        strokeWidth="2"
        strokeDasharray="3 6"
        className="stroke-white/70"
      />
      <path
        d="M90 172L70 62L190 36L258 98L246 130"
        pathLength={1}
        strokeDasharray="1 1"
        strokeWidth="3.5"
        className="parcel-line stroke-marker"
        style={at(150)}
      />
      <circle
        cx="246"
        cy="130"
        r="5.5"
        className="parcel-point fill-marker"
        style={at(450)}
      />
      <Label x={160} y={106}>
        masa
      </Label>
      <Label x={160} y={126}>
        berlaku
      </Label>
      <Label x={288} y={160}>
        sisa
      </Label>
    </>
  ),
};

/** Gambar ukur kecil per situasi. Dekoratif; maknanya ada di teks panel. */
export function SituationSketch({
  id,
  play,
  className,
}: {
  id: SituationId;
  /** Gambar ulang setiap kali panelnya dibuka. */
  play: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      strokeLinejoin="round"
      aria-hidden="true"
      data-reveal={play ? "play" : undefined}
      className={`parcel ${className ?? ""}`}
    >
      {sketches[id]}
    </svg>
  );
}
