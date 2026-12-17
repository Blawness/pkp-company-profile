"use client";

import { useReveal } from "@/components/animations/useReveal";
import { LawLayer, TitleLayer } from "@/components/services/layers";

const layers = { law: LawLayer, title: TitleLayer };

/** Satu lapis peta tampak atas, tergambar saat tergulir masuk. */
export function LayerPlate({
  layer,
  caption,
  labels,
}: {
  layer: keyof typeof layers;
  caption: string;
  /** Teks pada kanvas 640 x 480; `onMarker` untuk teks di atas bidang kuning. */
  labels: { text: string; x: number; y: number; onMarker?: boolean }[];
}) {
  const ref = useReveal<SVGSVGElement>();
  const Layer = layers[layer];

  return (
    <figure>
      <div data-tone="forest" className="bg-forest-950">
        <svg
          ref={ref}
          viewBox="0 0 640 480"
          fill="none"
          aria-hidden="true"
          className="parcel block h-auto w-full"
        >
          <Layer />
          {labels.map((label) => (
            <text
              key={label.text}
              x={label.x}
              y={label.y}
              textAnchor="middle"
              className={
                label.onMarker
                  ? "fill-forest-950 font-mono text-[30px] sm:text-[21px]"
                  : "fill-white stroke-forest-950 font-mono text-[30px] sm:text-[21px]"
              }
              style={{ paintOrder: "stroke" }}
              strokeWidth="6"
              strokeLinejoin="round"
              fontWeight="500"
            >
              {label.text}
            </text>
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 max-w-[60ch] text-sm leading-6 text-ink-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
