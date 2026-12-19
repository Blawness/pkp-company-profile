import type { CSSProperties } from "react";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { getPortfolioBySlugForRender } from "@/lib/portfolios";
import Image from "next/image";
import { ArticleContent } from "@/components/article/ArticleContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { ArticleCover } from "@/components/article/ArticleCover";
import { ContourField } from "@/components/survey/ContourField";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Link } from "@/i18n/routing";

// Disimpan di CDN, disegarkan tiap 60 detik. Draft mode melewati cache ini.
export const revalidate = 60;

// Kosong: tiap slug dirender saat pertama dikunjungi, lalu disimpan.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const preview = (await draftMode()).isEnabled;
  const portfolio = await getPortfolioBySlugForRender(slug, preview);

  if (!portfolio) notFound();

  return {
    title: portfolio.title,
    description:
      portfolio.excerpt || `Detail proyek portofolio: ${portfolio.title}`,
    alternates: buildAlternates(locale, `portofolio/${slug}`),
    openGraph: buildOpenGraph(locale, `portofolio/${slug}`, {
      title: portfolio.title,
      description: portfolio.excerpt ?? undefined,
      image: portfolio.coverImageUrl,
    }),
    robots: preview ? { index: false } : undefined,
  };
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default async function PortofolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug } = await params;
  const preview = (await draftMode()).isEnabled;
  const portfolio = await getPortfolioBySlugForRender(slug, preview);

  if (!portfolio) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    headline: portfolio.title,
    description: portfolio.excerpt,
    image: portfolio.coverImageUrl ?? undefined,
    datePublished: portfolio.publishedAt?.toISOString(),
    author: { "@type": "Organization", name: "PKP" },
  };

  return (
    <main>
      <article>
        <header
          data-tone="forest"
          className="relative isolate overflow-hidden bg-forest-950 text-white"
        >
          <ContourField tone="forest" className="bg-white/10" />
          <div className="mx-auto grid max-w-[1200px] gap-x-12 px-6 pt-28 md:px-10 lg:min-h-[38rem] lg:grid-cols-12 lg:pt-0">
            <div className="flex flex-col justify-center pb-12 lg:col-span-7 lg:pb-20 lg:pt-32">
              <div className="enter flex flex-wrap items-center gap-x-3">
                <Link
                  href="/portofolio"
                  className="eyebrow inline-flex min-h-11 items-center hover:underline hover:underline-offset-4"
                >
                  Portofolio
                </Link>
                {portfolio.tags.length > 0 && (
                  <>
                    <span aria-hidden className="h-px w-6 bg-marker" />
                    <span className="eyebrow">
                      {portfolio.tags.join(" · ")}
                    </span>
                  </>
                )}
              </div>
              <MaskedText
                as="h1"
                trigger="mount"
                text={portfolio.title}
                className="mt-4 font-display text-[clamp(2.25rem,1.5rem+2.6vw,3.75rem)] leading-[1.08] tracking-[-0.02em] text-balance"
              />
              {portfolio.excerpt && (
                <p
                  className="enter mt-6 max-w-[54ch] text-pretty text-base leading-8 text-white/85"
                  style={delay(160)}
                >
                  {portfolio.excerpt}
                </p>
              )}
              {/* Klien dan lokasi dari CMS sengaja tidak dirender: halaman
                  indeks berjanji data klien tidak ditampilkan. */}
              {portfolio.year && (
                <dl
                  className="enter mt-10 border-t border-white/20 pt-6"
                  style={delay(240)}
                >
                  <dt className="text-sm text-white/75">Tahun</dt>
                  <dd className="mt-1 text-base font-medium">
                    {portfolio.year}
                  </dd>
                </dl>
              )}
            </div>

            {/* Sampul menempel ke tepi kanan layar di desktop, penuh di HP. */}
            <div className="relative -mx-6 aspect-[8/5] md:-mx-10 lg:col-span-5 lg:mx-0 lg:aspect-auto">
              <div className="absolute inset-0 overflow-hidden lg:right-[min(-2.5rem,calc((1200px-100vw)/2-2.5rem))]">
                {portfolio.coverImageUrl ? (
                  <>
                    <Image
                      src={portfolio.coverImageUrl}
                      alt={`Foto proyek ${portfolio.title}`}
                      fill
                      preload
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                    {/* Menu di header berwarna putih; sampul bisa berlangit terang. */}
                    <div className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-forest-950/85 to-transparent lg:block" />
                  </>
                ) : (
                  <ArticleCover
                    slug={portfolio.slug}
                    category="Pengukuran & Batas"
                  />
                )}
              </div>
            </div>
          </div>
        </header>

        <Section tone="canvas">
          {portfolio.content ? (
            <div className="max-w-[68ch]">
              <ArticleContent
                html={portfolio.content}
                className="[&>:first-child]:mt-0!"
              />
            </div>
          ) : (
            <p className="max-w-[54ch] text-pretty text-base leading-8 text-ink-muted">
              Uraian proyek ini belum kami tulis. Untuk melihat cara tim ukur
              kami bekerja, buka dokumentasi lapangan di halaman portofolio.
            </p>
          )}

          {portfolio.gallery.length > 0 && (
            <div className="mt-20">
              <SectionHead title="Galeri proyek" />
              <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2">
                {portfolio.gallery.map((img, idx) => (
                  <Reveal key={img.url + idx}>
                    <figure>
                      <div className="relative aspect-[4/3] overflow-hidden bg-forest-900">
                        <Image
                          src={img.url}
                          alt={img.alt || `Foto proyek ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                      {img.caption && (
                        <figcaption className="mt-3 text-sm leading-6 text-ink-muted">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <Button href="/portofolio" variant="link" className="mt-14">
            Lihat semua portofolio
          </Button>
        </Section>

        <Section tone="forest" className="relative isolate overflow-hidden">
          <ContourField tone="forest" className="bg-white/8" />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <MaskedText
                text="Punya kebutuhan yang serupa?"
                className="font-display text-h2 max-w-[20ch] text-balance"
              />
              <p className="mt-5 max-w-[52ch] text-pretty text-base leading-8 text-white/85">
                Ceritakan keadaan tanah Anda lewat WhatsApp. Nama proyek ini
                sudah kami tulis di pesan pembuka.
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <WhatsAppButton
                variant="light"
                message={`Halo PKP, saya melihat proyek "${portfolio.title}" di situs dan punya kebutuhan serupa.`}
              />
            </div>
          </div>
        </Section>

        <JsonLd data={jsonLd} />
      </article>
    </main>
  );
}
