"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { storyProgress } from "@/components/home/land-to-map/progress";
import { SurveyDiagram } from "@/components/home/land-to-map/SurveyDiagram";
import { cn } from "@/lib/cn";
import { surveyStages } from "@/lib/data/survey-stages";

const LIVE_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(LIVE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Diagram dan keterangannya selebar ini, baik yang lengket maupun per tahap. */
const figureWidth =
  "mx-auto w-full lg:max-w-[min(100%,calc((100svh-12rem)*600/560))]";

/**
 * Cerita gulir "Dari lahan ke peta". HTML server adalah daftar enam tahap,
 * masing-masing dengan diagramnya. Di layar lebar diagram itu digantikan satu
 * diagram lengket di kolom yang sama, jadi tata letak tidak bergeser.
 */
export function LandToMap() {
  const live = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(LIVE_QUERY).matches,
    () => false,
  );
  const listRef = useRef<HTMLOListElement>(null);
  const diagramRef = useRef<SVGSVGElement>(null);
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    const list = listRef.current;
    if (!live || !list) return;
    const titles = [...list.querySelectorAll("h3")];
    let frame = 0;

    const update = () => {
      frame = 0;
      const t = storyProgress(
        titles.map((title) => title.getBoundingClientRect().top),
        window.innerHeight,
      );
      diagramRef.current?.style.setProperty("--t", t.toFixed(3));
      setCurrent(Math.max(1, Math.ceil(t)));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [live]);

  return (
    <Section tone="canvas" id="dari-lahan-ke-peta">
      <SectionHead
        eyebrow="Cara kami mengukur"
        title="Dari lahan ke peta"
        lead="Enam tahap yang umumnya dilalui tim ukur kami, dari rencana titik kontrol sampai lembar peta. Urutannya bisa menyesuaikan kondisi di lapangan."
      />

      <div className="relative mt-12 lg:mt-4">
        <ol ref={listRef}>
          {/* Ruang di bawah tahap terakhir: peta yang selesai sempat diam dilihat. */}
          {surveyStages.map((stage, i) => (
            <li
              key={stage.term}
              className="border-t border-hairline py-12 first:border-t-0 first:pt-0 lg:grid lg:min-h-[88svh] lg:grid-cols-12 lg:items-center lg:gap-x-16 lg:border-t-0 lg:py-10 lg:first:pt-10 lg:motion-safe:last:pb-[32svh]"
            >
              <div className="lg:col-span-5">
                <Reveal>
                  <p className="font-mono text-sm text-ink-muted">
                    <span className="font-medium text-forest-700">
                      Tahap {i + 1}/{surveyStages.length}
                    </span>{" "}
                    {stage.term}
                  </p>
                  <h3 className="mt-4 font-display text-[clamp(1.625rem,2.6vw,2.25rem)] leading-tight text-balance">
                    {stage.title}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-base leading-7 text-pretty text-ink-muted">
                    {stage.body}
                  </p>
                  {stage.points && (
                    <ul className="mt-5 max-w-[46ch] border-b border-hairline">
                      {stage.points.map((point) => (
                        <li
                          key={point}
                          className="border-t border-hairline py-2.5 text-[0.9375rem] leading-6"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>
                {stage.photos && (
                  <div className="mt-8 grid max-w-md grid-cols-2 gap-4">
                    {stage.photos.map((photo) => (
                      <FieldPhoto
                        key={photo.name}
                        {...photo}
                        ratio={stage.photos?.length === 1 ? "3 / 2" : "4 / 5"}
                        sizes="(max-width: 480px) 100vw, 448px"
                        className={cn(
                          stage.photos?.length === 1 && "col-span-2",
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>

              <figure
                className={cn(
                  "mt-8 lg:col-span-7 lg:mt-0",
                  live && "pointer-events-none opacity-0",
                )}
              >
                <div className={figureWidth}>
                  <div className="aspect-[600/560]">
                    {!live && <SurveyDiagram stage={i + 1} />}
                  </div>
                  <figcaption className="mt-3 text-sm leading-6 text-ink-muted">
                    {stage.legend}
                  </figcaption>
                </div>
              </figure>
            </li>
          ))}
        </ol>

        {live && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[calc((100%-11*4rem)/12*7+6*4rem)]"
          >
            <div className="sticky top-20 flex h-[calc(100svh-5rem)] items-center">
              <div className={figureWidth}>
                <SurveyDiagram scrubRef={diagramRef} />
                <div className="mt-3 flex gap-6 text-sm leading-6 text-ink-muted">
                  <p className="min-h-12 flex-1">
                    {surveyStages[current - 1].legend}
                  </p>
                  <p className="font-mono text-forest-700">
                    {current}/{surveyStages.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-sm leading-6 text-ink-muted">
        Diagram hanya ilustrasi, bukan data pekerjaan klien. Foto: pengukuran
        lahan di Bandung, Jawa Barat, Desember 2026.
      </p>
    </Section>
  );
}
