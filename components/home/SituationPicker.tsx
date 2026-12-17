"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { SituationSketch } from "@/components/home/SituationSketch";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { cn } from "@/lib/cn";
import { situations } from "@/lib/data/situations";

/**
 * Pemilih situasi dengan pola tab. Di layar lebar daftar dan panel berdampingan,
 * dan semua panel menempati sel yang sama supaya tingginya tidak berubah;
 * di HP panel terbuka tepat di bawah pilihannya (lewat `order`), sementara
 * struktur tablist di DOM tetap utuh. Semua panel ada di HTML, dan tanpa
 * JavaScript semuanya ditampilkan.
 */
export function SituationPicker() {
  const t = useTranslations("Services");
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(index: number) {
    const tab = tabs.current[index];
    const before = tab?.getBoundingClientRect().top ?? 0;
    flushSync(() => setActive(index));
    tab?.focus({ preventScroll: true });
    // Di HP panel di atasnya menutup; tahan pilihan yang disentuh di tempatnya.
    const shift = (tab?.getBoundingClientRect().top ?? 0) - before;
    if (shift) window.scrollBy({ top: shift, behavior: "instant" });
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = situations.length - 1;
    const next = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
  }

  return (
    <div className="grid border-b border-hairline lg:grid-cols-[5fr_7fr] lg:border-b-0">
      <div
        role="tablist"
        aria-label="Situasi tanah Anda"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="contents lg:col-start-1 lg:row-start-1 lg:grid lg:border-b lg:border-hairline"
      >
        {situations.map((situation, i) => (
          <button
            key={situation.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${situation.id}`}
            aria-controls={`panel-${situation.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            style={{ order: i * 2 }}
            className={cn(
              "group flex min-h-16 cursor-pointer items-center gap-4 border-t border-hairline py-4 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brass lg:px-6",
              i === active
                ? "bg-forest-950 px-5 text-white"
                : "hover:text-forest-700",
            )}
          >
            {/* Simbol titik ukur */}
            <span
              aria-hidden
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                i === active
                  ? "border-marker"
                  : "border-ink/30 group-hover:border-forest-700",
              )}
            >
              <span
                className={cn(
                  "h-1 w-1 rounded-full",
                  i === active && "bg-marker",
                )}
              />
            </span>
            <span className="font-display text-xl leading-snug md:text-2xl">
              {situation.title}
            </span>
          </button>
        ))}
      </div>

      {situations.map((situation, i) => (
        <div
          key={situation.id}
          role="tabpanel"
          id={`panel-${situation.id}`}
          aria-labelledby={`tab-${situation.id}`}
          tabIndex={0}
          data-tone="forest"
          data-active={i === active}
          style={{ order: i * 2 + 1 }}
          className="flex flex-col bg-forest-950 px-5 pb-8 pt-2 text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-marker data-[active=false]:max-lg:hidden data-[active=false]:lg:invisible noscript:visible! noscript:flex! sm:px-8 lg:col-start-2 lg:row-start-1 lg:p-10 noscript:lg:row-start-auto"
        >
          <div className={cn("flex flex-1 flex-col", i === active && "enter")}>
            <p className="hidden font-display text-h2 mb-4 noscript:lg:block">
              {situation.title}
            </p>
            <div className="grid items-center gap-6 sm:grid-cols-[1fr_15rem]">
              <p className="text-pretty text-lg leading-8 text-white/90 lg:text-xl lg:leading-9">
                {situation.lead}
              </p>
              <SituationSketch
                id={situation.id}
                play={i === active}
                className="w-full max-w-60 max-sm:hidden"
              />
            </div>

            <div className="mt-8 grid gap-8 border-t border-white/15 pt-6 sm:grid-cols-2">
              <div>
                <h3 className="eyebrow">Langkah awal</h3>
                <ol className="mt-4 grid gap-4 text-[0.9375rem] leading-6 text-white/85">
                  {situation.steps.map((step, n) => (
                    <li key={step} className="grid grid-cols-[1.5rem_1fr]">
                      <span aria-hidden className="font-mono text-marker">
                        {n + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="eyebrow">Dokumen yang disiapkan</h3>
                <ul className="mt-4 grid gap-3 text-[0.9375rem] leading-6 text-white/85">
                  {situation.documents.map((doc) => (
                    <li
                      key={doc}
                      className="relative pl-6 before:absolute before:left-0 before:top-3 before:h-px before:w-3 before:bg-marker"
                    >
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-4 pt-10">
              <WhatsAppButton variant="light" message={situation.message}>
                Tanyakan situasi ini
              </WhatsAppButton>
              <Button
                href={`/layanan#${situation.serviceId}`}
                variant="link"
                tone="light"
              >
                {t(`list.${situation.serviceId}.title`)}
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
