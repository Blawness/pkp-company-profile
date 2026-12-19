import { use } from "react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeHeroSection } from "@/components/sections/HomeHeroSection";
import { HomeArticles } from "@/components/home/HomeArticles";
import { LandToMap } from "@/components/home/LandToMap";
import { SituationPicker } from "@/components/home/SituationPicker";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { ContourField } from "@/components/survey/ContourField";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Link } from "@/i18n/routing";
import { services } from "@/lib/data/services";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";

// Beranda tetap statis; artikel yang baru terbit muncul paling lama 5 menit.
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  return {
    // `absolute` melewati title.template dari layout; template tidak berlaku
    // untuk page.js pada route segment yang sama, jadi judul ditulis penuh.
    title: { absolute: t("title") },
    description: t("description"),
    alternates: buildAlternates(locale, ""),
    openGraph: buildOpenGraph(locale, "", {
      title: t("title"),
      description: t("description"),
    }),
  };
}

export default function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  // Tanpa ini next-intl membaca header dan halaman dirender tiap kunjungan.
  setRequestLocale(use(params).locale);

  const tServices = useTranslations("Services");

  return (
    <main>
      <HomeHeroSection />

      <Section tone="canvas" id="situasi">
        <SectionHead
          eyebrow="Mulai dari sini"
          title="Apa yang sedang Anda hadapi?"
          lead="Pilih yang paling mirip. Anda akan melihat langkah awal dan dokumen yang sebaiknya disiapkan."
        />
        <Reveal className="mt-12">
          <SituationPicker />
        </Reveal>
      </Section>

      <LandToMap />

      <Section tone="paper">
        <SectionHead
          eyebrow="Layanan"
          title="Dari dokumen sampai patok di lapangan"
        />
        <ul className="mt-12 border-b border-hairline">
          {services.map(({ id }) => (
            <li key={id}>
              <Link
                href={`/layanan#${id}`}
                className="group relative grid gap-x-10 gap-y-3 border-t border-hairline py-8 outline-none focus-visible:ring-2 focus-visible:ring-brass md:grid-cols-[1fr_24rem_2rem] md:items-center md:py-11"
              >
                {/* Garis batas yang tergambar dari kiri saat disorot. */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-forest-700 transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <MaskedText
                  as="h3"
                  text={tServices(`list.${id}.title`)}
                  className="font-display text-h2 max-w-[18ch] transition-colors duration-300 group-hover:text-forest-700"
                />
                <p className="text-base leading-7 text-ink-muted">
                  {serviceSummaries[id]}
                </p>
                <span
                  aria-hidden
                  className="text-2xl text-forest-700 transition-transform duration-500 ease-out group-hover:translate-x-1.5 max-md:hidden"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <HomeArticles />

      <Section tone="forest" className="relative isolate overflow-hidden">
        <ContourField tone="forest" className="bg-white/8" />
        <MaskedText
          as="h2"
          text="Urusan tanah butuh presisi, bukan hanya basa-basi."
          className="font-display text-display max-w-[18ch] text-balance"
        />
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-[46ch] text-lg leading-8 text-white/80">
            Ceritakan letak tanahnya, dokumen yang Anda pegang, dan kendalanya.
            Dari situ kita tentukan langkah pertamanya.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <WhatsAppButton variant="light" />
            <Button href="/kontak" variant="link" tone="light">
              Kontak lainnya
            </Button>
          </div>
        </Reveal>
      </Section>
    </main>
  );
}

/** Ringkasan dari `Services.list.*.sections` di messages/id.json. */
const serviceSummaries: Record<(typeof services)[number]["id"], string> = {
  "konsultasi-hukum-pertanahan":
    "Konsultasi masalah hukum tanah, penyusunan legal opinion, dan kepatuhan terhadap aturan pertanahan dan tata ruang.",
  "pengurusan-sertifikat-tanah":
    "Pendaftaran pertama kali, Hak Milik, HGB, HGU, Hak Pakai, balik nama, pemecahan, penggabungan, dan LSD.",
  "pengukuran-lahan":
    "Pengukuran bidang, identifikasi dan penegasan batas, serta ringkasan hasil ukur untuk administrasi.",
};
