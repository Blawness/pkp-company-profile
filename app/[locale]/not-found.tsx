import { useTranslations } from "next-intl";
import { ContourField } from "@/components/survey/ContourField";
import { ParcelDraw } from "@/components/survey/ParcelDraw";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export default function NotFound() {
  const t = useTranslations("NotFound");
  const tButtons = useTranslations("Common.buttons");

  return (
    <main>
      <Section
        tone="forest"
        className="relative isolate content-center overflow-hidden pt-32 md:min-h-[44rem] md:pt-32"
      >
        <ContourField tone="forest" className="bg-white/8" />
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 className="font-display text-display mt-6 text-balance">
              {t("title")}
            </h1>
            <p className="mt-6 max-w-[44ch] text-pretty text-base leading-8 text-white/80">
              {t("description")}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button
                href="/"
                variant="solid"
                tone="light"
                className="min-h-12"
              >
                {tButtons("backToHome")}
              </Button>
              <WhatsAppButton variant="outline">{t("whatsapp")}</WhatsAppButton>
            </div>
          </div>

          {/* Pengukuran yang berhenti sebelum T5: bidangnya tidak tertutup.
              Lapisan kedua menuntaskan T4, yang pada progress ini belum penuh. */}
          <div aria-hidden="true" className="relative mx-auto w-full max-w-lg">
            <ParcelDraw progress={0.43} tone="forest" />
            <svg
              viewBox="0 0 640 480"
              fill="none"
              className="absolute inset-0 h-auto w-full overflow-visible motion-reduce:hidden"
            >
              <path
                d="M537.5 187L484.5 383"
                className="stroke-marker"
                strokeWidth="2.5"
              />
              <text
                x="500"
                y="412"
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white font-mono"
                fontSize="17"
                fontWeight="500"
              >
                T4
              </text>
              <path
                d="M470 391L206 373.5M183 352L112 138"
                className="stroke-white/45"
                strokeWidth="1.5"
                strokeDasharray="6 8"
              />
              <circle
                cx="186"
                cy="372"
                r="20"
                className="stroke-marker"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <text
                x="186"
                y="373"
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-marker font-mono"
                fontSize="20"
              >
                ?
              </text>
              <text
                x="186"
                y="416"
                textAnchor="middle"
                className="fill-white font-mono"
                fontSize="17"
                fontWeight="500"
              >
                T5
              </text>
            </svg>
          </div>
        </div>
      </Section>
    </main>
  );
}
