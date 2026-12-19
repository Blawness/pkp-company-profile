import type { CSSProperties } from "react";
import { draftMode } from "next/headers";
import { listPublishedPortfolios } from "@/lib/portfolios";
import { PortfolioCard } from "../../components/sections/PortfolioCard";
import { FrameReveal } from "@/components/animations/FrameReveal";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { FieldRecord } from "@/components/portfolio/FieldRecord";
import { ContourField } from "@/components/survey/ContourField";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";

// Disimpan di CDN, disegarkan tiap 60 detik. Draft mode melewati cache ini.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const title = "Portofolio";
  const description =
    "Dokumentasi pengukuran lahan oleh tim ukur PT Presisi Konsulindo Prima di Bandung, Jawa Barat, dari rencana titik kontrol sampai peta.";
  return {
    title,
    description,
    openGraph: buildOpenGraph(locale, "portofolio", { title, description }),
    alternates: buildAlternates(locale, "portofolio"),
    robots: (await draftMode()).isEnabled ? { index: false } : undefined,
  };
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default async function PortofolioIndexPage() {
  const portfolios = await listPublishedPortfolios();

  return (
    <main>
      <section
        data-tone="forest"
        className="relative isolate overflow-hidden bg-forest-950 text-white"
      >
        <ContourField tone="forest" className="bg-white/10" />
        <div className="mx-auto grid max-w-[1200px] gap-x-12 px-6 pt-28 md:px-10 lg:min-h-[42rem] lg:grid-cols-12 lg:pt-0">
          <div className="flex flex-col justify-center pb-12 lg:col-span-7 lg:pb-20 lg:pt-32">
            <div className="eyebrow enter">Portofolio</div>
            <MaskedText
              as="h1"
              trigger="mount"
              text="Pekerjaan kami di lapangan"
              className="font-display text-display mt-5 max-w-[15ch] text-balance"
            />
            <p
              className="enter mt-6 max-w-[46ch] text-pretty text-base leading-8 text-white/85"
              style={delay(250)}
            >
              Dokumentasi tim ukur PKP, tahap demi tahap. Nama klien, nama desa,
              dan koordinat sengaja tidak kami tampilkan.
            </p>
            <div
              className="enter mt-9 flex flex-wrap items-center gap-x-8 gap-y-5"
              style={delay(350)}
            >
              <WhatsAppButton
                variant="light"
                message="Halo PKP, saya ingin mengukur lahan. Lokasinya di ..."
              >
                Tanya soal pengukuran
              </WhatsAppButton>
              <Button href="/layanan" variant="link" tone="light">
                Lihat layanan
              </Button>
            </div>
          </div>
          {/* Foto menempel ke tepi kanan layar di desktop, penuh di HP. */}
          <div className="relative -mx-6 aspect-square md:-mx-10 lg:col-span-5 lg:mx-0 lg:aspect-auto">
            <div className="absolute inset-0 overflow-hidden lg:right-[min(-2.5rem,calc((1200px-100vw)/2-2.5rem))]">
              <FieldPhoto
                name="gnss-di-atas-premark"
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-forest-950/85 to-transparent lg:block" />
            </div>
          </div>
        </div>
      </section>

      {portfolios.length > 0 && (
        <Section tone="canvas">
          <SectionHead eyebrow="Proyek" title="Proyek yang kami kerjakan" />
          <ul className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
            {portfolios.map((item, i) => {
              // Jumlah ganjil: proyek terbaru selebar kisi, sisanya berpasangan.
              const featured = i === 0 && portfolios.length % 2 === 1;
              return (
                <li key={item.id} className={featured ? "md:col-span-2" : ""}>
                  <Reveal className="h-full">
                    <PortfolioCard portfolio={item} featured={featured} />
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      <FieldRecord />

      <Section tone="canvas">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-7">
            <MaskedText
              text={"Punya\u00a0lahan yang perlu diukur?"}
              className="font-display text-display text-balance lg:max-w-[13ch]"
            />
            <p className="mt-6 max-w-[48ch] text-pretty text-base leading-8 text-ink-muted">
              Sebutkan lokasi, perkiraan luas, dan dokumen yang Anda pegang.
              Kebun, sawah, atau pekarangan, kondisi lahannya ikut menentukan
              cara mengukurnya.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
              <WhatsAppButton message="Halo PKP, saya punya lahan yang perlu diukur. Lokasi, perkiraan luas, dan dokumennya: " />
              <Button href="/layanan#pengukuran-lahan" variant="link">
                Layanan pengukuran lahan
              </Button>
            </div>
          </div>
          <FrameReveal className="aspect-[4/5] lg:col-span-5">
            <FieldPhoto
              name="mengukur-di-kebun-campuran"
              fill
              sizes="(max-width: 1024px) 100vw, 440px"
            />
          </FrameReveal>
        </div>
      </Section>
    </main>
  );
}
