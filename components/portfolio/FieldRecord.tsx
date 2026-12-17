import { FrameReveal } from "@/components/animations/FrameReveal";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { SurveyDiagram } from "@/components/home/land-to-map/SurveyDiagram";
import { ContourField } from "@/components/survey/ContourField";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { ScrollRegionFocus } from "@/components/ui/ScrollRegionFocus";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { cn } from "@/lib/cn";
import { surveyStages } from "@/lib/data/survey-stages";

const facts = [
  ["Lokasi", "Bandung, Jawa Barat"],
  ["Waktu", "Desember 2026"],
  ["Pekerjaan", "Pengukuran lahan"],
];

const checks = [
  {
    title: "Nivo",
    body: "Gelembungnya berada di tengah lingkaran. Artinya tongkat ukur berdiri tegak.",
  },
  {
    title: "Posisi tongkat",
    body: "Ujungnya tepat di atas premark, tanda silang merah di tanah.",
  },
  {
    title: "Koordinat",
    body: "Setelah alat tegak dan tepat di titiknya, koordinat direkam di tempat.",
  },
];

/**
 * Dokumentasi pengukuran di Bandung sebagai galeri enam tahap. Tahap yang tidak
 * punya foto memakai diagram, bukan foto dari tahap lain.
 */
export function FieldRecord() {
  return (
    <>
      <Section
        tone="paper"
        id="dokumentasi-lapangan"
        className="overflow-hidden"
      >
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12 lg:items-end">
          <SectionHead
            eyebrow="Dokumentasi lapangan"
            title="Pengukuran lahan di Bandung, Jawa Barat"
            className="w-full lg:col-span-7"
          />
          <Reveal className="lg:col-span-5">
            <dl className="border-b border-hairline text-base leading-7">
              {facts.map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[7rem_1fr] border-t border-hairline py-3"
                >
                  <dt className="text-ink-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Di HP dan tablet galeri digeser ke samping; kisi 3 x 2 mulai `lg`. */}
        <div
          role="region"
          aria-label="Galeri enam tahap pengukuran"
          tabIndex={0}
          data-scroll-region
          className="-mx-6 mt-12 snap-x snap-mandatory scroll-px-6 overflow-x-auto px-6 pb-4 pt-2 focus-visible:outline-2 focus-visible:outline-forest-700 md:-mx-10 md:scroll-px-10 md:px-10 lg:mx-0 lg:mt-20 lg:snap-none lg:overflow-visible lg:p-0"
        >
          <ol className="flex w-max lg:grid lg:w-auto lg:grid-cols-3 lg:gap-x-8 lg:gap-y-20">
            {surveyStages.map((stage, i) => {
              const photo = stage.photos?.[0];
              return (
                <li
                  key={stage.term}
                  className="relative w-[78vw] max-w-[22rem] group shrink-0 snap-start pr-5 pt-7 last:pr-0 lg:w-auto lg:max-w-none lg:pr-0"
                >
                  {/* Garis ukur menyambung melewati jarak antarkolom. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px bg-forest-700/40 lg:-right-8 lg:group-nth-[3n]:right-0"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-forest-700 bg-paper"
                  />
                  <p className="font-mono text-sm leading-6 text-ink-muted">
                    <span className="font-medium text-forest-700">
                      {i + 1}/{surveyStages.length}
                    </span>{" "}
                    {stage.term}
                  </p>
                  <FrameReveal className="mt-4 aspect-[4/5] bg-forest-900">
                    {photo ? (
                      <FieldPhoto
                        name={photo.name}
                        fill
                        sizes="(max-width: 1024px) 352px, 360px"
                      />
                    ) : (
                      <div
                        className={cn(
                          "flex h-full items-center",
                          // Lembar peta diberi tepi supaya terbaca sebagai kertas.
                          i === surveyStages.length - 1 && "px-5",
                        )}
                      >
                        <SurveyDiagram
                          stage={i + 1}
                          className="[&_text]:text-[21px]!"
                        />
                      </div>
                    )}
                  </FrameReveal>
                  <h3 className="mt-5 font-display text-2xl leading-snug text-balance">
                    {stage.title}
                  </h3>
                  <p className="mt-3 max-w-[44ch] text-pretty text-base leading-7 text-ink-muted">
                    {stage.body}
                  </p>
                  {/* Pemeriksaan pada tahap berfoto dibahas di bagian bawah. */}
                  {!photo && stage.points && (
                    <ul className="mt-4 max-w-[44ch] text-[0.9375rem] leading-6">
                      {stage.points.map((point) => (
                        <li
                          key={point}
                          className="border-t border-hairline py-2.5"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <ScrollRegionFocus />

        <p className="mt-10 max-w-[68ch] text-sm leading-6 text-ink-muted lg:mt-16">
          Gambar tahap 1, 4, dan 6 adalah diagram ilustrasi, bukan data
          pekerjaan klien. Foto lainnya diambil di lokasi.
        </p>
      </Section>

      <Section tone="forest" className="relative isolate overflow-hidden">
        <ContourField tone="forest" className="bg-white/8" />
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="relative lg:col-span-6">
            <FrameReveal className="aspect-square">
              <FieldPhoto
                name="nivo-dan-kompas-tripod"
                fill
                sizes="(max-width: 1024px) 100vw, 540px"
              />
              <PhotoNotes />
            </FrameReveal>
          </div>
          <div className="lg:col-span-6">
            <MaskedText
              text="Alat harus tegak sebelum titik direkam"
              className="font-display text-h2 max-w-[18ch] text-balance"
            />
            <p className="mt-5 max-w-[50ch] text-pretty text-base leading-8 text-white/85">
              Alat yang miring memengaruhi ketelitian hasil. Karena itu tiga hal
              ini diperiksa di setiap titik.
            </p>
            <dl className="mt-10 border-b border-white/20">
              {checks.map(({ title, body }) => (
                <div
                  key={title}
                  className="grid gap-1 border-t border-white/20 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6"
                >
                  <dt className="font-semibold leading-7">{title}</dt>
                  <dd className="text-pretty text-base leading-7 text-white/85">
                    {body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>
    </>
  );
}

/** Penunjuk nivo dan kompas di atas foto persegi. Maknanya ada di teks. */
function PhotoNotes() {
  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      <g className="stroke-marker" strokeWidth="2">
        <circle cx="200" cy="347" r="27" />
        <path d="M173 347H112" />
        <circle cx="249" cy="309" r="29" />
        <path d="M266 285L318 212H336" />
      </g>
      <g className="fill-forest-950">
        <rect x="44" y="331" width="68" height="32" />
        <rect x="336" y="196" width="92" height="32" />
      </g>
      <g
        className="fill-white font-mono"
        fontSize="17"
        textAnchor="middle"
        dominantBaseline="central"
      >
        <text x="78" y="348">
          Nivo
        </text>
        <text x="382" y="213">
          Kompas
        </text>
      </g>
    </svg>
  );
}
