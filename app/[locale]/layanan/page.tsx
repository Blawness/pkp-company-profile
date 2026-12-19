import { use } from "react";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FrameReveal } from "@/components/animations/FrameReveal";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { LayerPlate } from "@/components/services/LayerPlate";
import { LayerStack } from "@/components/services/layers";
import { ProcessTrack } from "@/components/services/ProcessTrack";
import { ServiceDetail } from "@/components/services/ServiceDetail";
import { ServiceNav } from "@/components/services/ServiceNav";
import { ContourField } from "@/components/survey/ContourField";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { services } from "@/lib/data/services";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Services" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "layanan"),
    openGraph: buildOpenGraph(locale, "layanan", {
      title: t("title"),
      description: t("description"),
    }),
  };
}

export default function LayananPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  // Tanpa ini next-intl membaca header dan halaman dirender tiap kunjungan.
  setRequestLocale(use(params).locale);

  const t = useTranslations("Services");
  const tList = useTranslations("Services.list");

  return (
    <main>
      <Hero />

      {/* Pembungkus ini melepas navigasi lengket setelah layanan terakhir. */}
      <div>
        <ServiceNav
          label={t("nav.label")}
          items={services.map(({ id }) => ({
            id,
            title: tList(`${id}.title`),
            short: tList(`${id}.short`),
          }))}
        />

        <ServiceDetail
          id="konsultasi-hukum-pertanahan"
          media={
            <LayerPlate
              layer="law"
              caption={tList("konsultasi-hukum-pertanahan.figure.caption")}
              labels={[
                {
                  text: tList("konsultasi-hukum-pertanahan.figure.zoneA"),
                  x: 70,
                  y: 60,
                },
                {
                  text: tList("konsultasi-hukum-pertanahan.figure.zoneB"),
                  x: 570,
                  y: 440,
                },
              ]}
            />
          }
        />

        <ServiceDetail
          id="pengurusan-sertifikat-tanah"
          media={
            <LayerPlate
              layer="title"
              caption={tList("pengurusan-sertifikat-tanah.figure.caption")}
              labels={[
                {
                  text: tList("pengurusan-sertifikat-tanah.figure.parcel"),
                  x: 336,
                  y: 242,
                  onMarker: true,
                },
              ]}
            />
          }
        >
          <ProcessTrack
            title={tList("pengurusan-sertifikat-tanah.process.title")}
            steps={tList.raw("pengurusan-sertifikat-tanah.process.steps")}
          />
        </ServiceDetail>

        <ServiceDetail
          id="pengukuran-lahan"
          media={
            <figure>
              <FrameReveal className="aspect-[4/5] lg:aspect-square">
                <FieldPhoto
                  name="menegakkan-tongkat-di-batas-lahan"
                  fill
                  sizes="(max-width: 1024px) 100vw, 640px"
                />
              </FrameReveal>
              <figcaption className="mt-3 text-sm leading-6 text-ink-muted">
                {tList("pengukuran-lahan.figure.main")}
              </figcaption>
            </figure>
          }
        />
      </div>

      <Section tone="forest" className="relative isolate">
        <ContourField tone="forest" className="bg-white/8" />
        <MaskedText
          text={t("closing.title")}
          className="font-display text-h2 max-w-[22ch] text-balance"
        />
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[52ch] leading-8 text-white/80">
            {t("closing.lead")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <WhatsAppButton variant="light" />
            <Button href="/kontak" variant="link" tone="light">
              {t("closing.contact")}
            </Button>
          </div>
        </Reveal>
      </Section>
    </main>
  );
}

function Hero() {
  const t = useTranslations("Services");

  return (
    <section
      data-tone="forest"
      className="relative isolate overflow-hidden bg-forest-950 text-white"
    >
      <ContourField tone="forest" className="bg-white/8" />
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-6 pb-16 pt-28 md:px-10 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-32">
        <div className="lg:col-span-6">
          <p className="eyebrow enter">{t("title")}</p>
          {/* Lebar ini memberi jumlah baris yang sama untuk font cadangan dan
              font asli, jadi isi di bawahnya tidak bergeser saat font tiba. */}
          <MaskedText
            as="h1"
            trigger="mount"
            text={t("hero.title")}
            className="font-display text-display mt-5 max-w-[18ch] text-balance lg:max-w-[13ch]"
          />
          <p
            className="enter mt-6 max-w-[50ch] text-pretty leading-8 text-white/80"
            style={{ "--delay": "200ms" } as CSSProperties}
          >
            {t("hero.subtitle")}
          </p>
          <div
            className="enter mt-9"
            style={{ "--delay": "300ms" } as CSSProperties}
          >
            <WhatsAppButton variant="light" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[30rem] lg:col-span-6 lg:max-w-[36rem]">
          <LayerStack
            labels={{
              law: t("hero.layers.law"),
              title: t("hero.layers.title"),
              survey: t("hero.layers.survey"),
            }}
          />
        </div>
      </div>
    </section>
  );
}
