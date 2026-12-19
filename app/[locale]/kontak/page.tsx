import { use } from "react";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { company } from "@/lib/data/company";
import {
  instagramHandle,
  instagramUrl,
  whatsappDisplay,
  whatsappUrl,
} from "@/lib/data/contact";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContourField } from "@/components/survey/ContourField";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton, WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";

const TOPICS = ["sertifikat", "batas", "beli", "nama", "hgb"] as const;

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "kontak"),
    openGraph: buildOpenGraph(locale, "kontak", {
      title: t("title"),
      description: t("description"),
    }),
  };
}

export default function KontakPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  // Tanpa ini next-intl membaca header dan halaman dirender tiap kunjungan.
  setRequestLocale(use(params).locale);

  const t = useTranslations("Contact");
  const tCompany = useTranslations("Company");

  const linkClass =
    "inline-block py-1 underline decoration-ink/30 underline-offset-4 transition-colors hover:text-forest-700 hover:decoration-forest-700";

  const info = [
    {
      label: t("info.phone"),
      value: (
        <a className={linkClass} href={company.contact.phoneHref}>
          {company.contact.phone}
        </a>
      ),
    },
    {
      label: t("info.email"),
      value: (
        <a className={linkClass} href={`mailto:${company.contact.email}`}>
          {company.contact.email}
        </a>
      ),
    },
    {
      label: t("info.instagram"),
      value: (
        <a
          className={linkClass}
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {instagramHandle}
        </a>
      ),
    },
    {
      label: t("info.address"),
      value: (
        <>
          <span className="block leading-7">{company.contact.address}</span>
          <a
            className={`${linkClass} mt-2`}
            href={company.contact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("info.maps")}
          </a>
        </>
      ),
    },
    {
      label: t("info.operational"),
      value: (
        <>
          {tCompany("operational.days")}
          <br />
          {tCompany("operational.hours")}
        </>
      ),
    },
  ];

  return (
    <main>
      <section
        data-tone="forest"
        className="relative isolate overflow-hidden bg-forest-950 text-white"
      >
        <ContourField tone="forest" className="bg-white/8" />
        <div className="mx-auto grid max-w-[1200px] px-6 md:min-h-[44rem] md:grid-cols-12 md:px-10">
          <div className="flex flex-col items-start justify-center pb-14 pt-32 md:col-span-7 md:pb-20 md:pr-10">
            <p className="eyebrow enter">{t("title")}</p>
            <MaskedText
              as="h1"
              trigger="mount"
              delay={0.05}
              text={t("hero.title")}
              className="font-display text-display mt-6 text-balance max-[389px]:max-w-[12ch]"
            />
            <p
              className="enter mt-6 max-w-[44ch] text-pretty text-base leading-8 text-white/80 md:text-lg"
              style={delay(200)}
            >
              {t("hero.subtitle")}
            </p>
            <div className="enter mt-9" style={delay(300)}>
              <WhatsAppButton variant="light">{t("hero.cta")}</WhatsAppButton>
              <p className="mt-6 font-mono text-lg tracking-tight">
                {whatsappDisplay}
              </p>
              <a
                href="#formulir"
                className="mt-2 inline-block py-2 text-sm text-white/80 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                {t("hero.toForm")}
              </a>
            </div>
          </div>
        </div>

        {/* Di HP foto mengikuti teks; mulai md memenuhi sisi kanan sampai tepi,
            di bawah header supaya alatnya tidak tertutup tombol dan menu. */}
        <div className="relative aspect-[4/5] md:absolute md:bottom-0 md:top-20 md:left-[55%] md:right-0 md:aspect-auto">
          <FieldPhoto
            name="pengamatan-gnss-premark"
            fill
            preload
            sizes="(max-width: 768px) 100vw, 45vw"
            className="md:[&_img]:object-[55%_10%]!"
          />
          <p className="absolute bottom-0 left-0 bg-forest-950 px-5 py-3 font-mono text-xs text-white/85">
            {t("hero.caption")}
          </p>
        </div>
      </section>

      <Section tone="canvas" id="topik">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionHead
              eyebrow={t("topicsHead.eyebrow")}
              title={t("topicsHead.title")}
              lead={t("topicsHead.lead")}
              className="md:sticky md:top-28"
            />
          </div>

          <ul className="border-b border-hairline md:col-span-7">
            {TOPICS.map((key, i) => (
              <li key={key} className="border-t border-hairline">
                <Reveal y={12} delay={i * 0.05}>
                  <a
                    href={whatsappUrl(t(`topics.${key}.message`))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-6 py-6"
                  >
                    <span className="flex-1">
                      <span className="block font-display text-xl leading-snug transition-colors group-hover:text-forest-700 md:text-2xl">
                        {t(`topics.${key}.title`)}
                      </span>
                      <span className="mt-2 block text-sm leading-6 text-ink-muted">
                        “{t(`topics.${key}.message`)}”
                      </span>
                    </span>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-forest-950/30 text-forest-950 transition-colors group-hover:border-forest-950 group-hover:bg-forest-950 group-hover:text-marker">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="paper" id="formulir" className="border-t border-hairline">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <SectionHead
              eyebrow={t("form.eyebrow")}
              title={t("form.title")}
              lead={t("pageDescription")}
            />
            <div className="mt-12">
              <ContactForm />
            </div>
          </div>

          <div id="info" className="lg:col-span-4 lg:col-start-9">
            <h2 className="eyebrow">{t("info.title")}</h2>
            <dl className="mt-4 border-b border-hairline">
              {info.map(({ label, value }) => (
                <div key={label} className="border-t border-hairline py-5">
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="mt-1 break-words text-base">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>
    </main>
  );
}
