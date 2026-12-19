import type { CSSProperties } from "react";
import { draftMode } from "next/headers";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/app/components/sections/ArticleCard";
import { MaskedText } from "@/components/animations/MaskedText";
import { Reveal } from "@/components/animations/Reveal";
import { ArticleContent } from "@/components/article/ArticleContent";
import { ArticleCover } from "@/components/article/ArticleCover";
import { ArticleSources } from "@/components/article/ArticleSources";
import {
  ArticleToc,
  ReadingProgress,
} from "@/components/article/ArticleReading";
import { prepareArticle } from "@/components/article/article-html";
import { formatArticleDate } from "@/components/article/format-date";
import { pickRelated, toPostPreview } from "@/components/article/post-preview";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContourField } from "@/components/survey/ContourField";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Link } from "@/i18n/routing";
import { getArticleMeta } from "@/lib/article-meta";
import {
  getArticleBySlugForRender,
  listPublishedArticles,
} from "@/lib/articles";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";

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
  const post = await getArticleBySlugForRender(slug, preview);

  if (!post) notFound();

  return {
    title: post.metaTitle ?? post.title,
    description:
      post.metaDescription ?? post.excerpt ?? `Artikel: ${post.title}`,
    alternates: buildAlternates(locale, `artikel/${slug}`),
    openGraph: {
      ...buildOpenGraph(locale, `artikel/${slug}`, {
        title: post.title,
        description: post.excerpt ?? undefined,
        image: post.ogImage || post.coverImageUrl,
      }),
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
    robots: preview ? { index: false } : undefined,
  };
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug } = await params;
  const preview = (await draftMode()).isEnabled;
  const post = await getArticleBySlugForRender(slug, preview);

  if (!post) notFound();

  const [meta, published] = await Promise.all([
    getArticleMeta(post.slug),
    listPublishedArticles(),
  ]);
  const { headings, minutes } = prepareArticle(post.content);
  const related = pickRelated(published, post);
  const hasToc = headings.length > 1;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.ogImage || post.coverImageUrl || undefined,
    datePublished: post.publishedAt?.toISOString(),
    author: { "@type": "Person", name: post.authorName ?? "PKP" },
  };

  return (
    <main>
      <ReadingProgress targetId="isi-artikel" />
      <article>
        <header
          data-tone="forest"
          className="relative isolate overflow-hidden bg-forest-950 text-white"
        >
          <ContourField tone="forest" className="bg-white/10" />
          <div className="mx-auto grid max-w-[1200px] gap-x-12 px-6 pt-28 md:px-10 lg:min-h-[38rem] lg:grid-cols-12 lg:pt-0">
            <div className="flex flex-col justify-center pb-12 lg:col-span-7 lg:pb-20 lg:pt-32">
              <nav
                aria-label="Remah roti"
                className="enter flex flex-wrap items-center gap-x-3"
              >
                <Link
                  href="/artikel"
                  className="eyebrow inline-flex min-h-11 items-center hover:underline hover:underline-offset-4"
                >
                  Artikel
                </Link>
                {post.categoryName && post.categorySlug && (
                  <>
                    <span aria-hidden className="h-px w-6 bg-marker" />
                    <Link
                      href={`/artikel?kategori=${post.categorySlug}`}
                      className="eyebrow inline-flex min-h-11 items-center hover:underline hover:underline-offset-4"
                    >
                      {post.categoryName}
                    </Link>
                  </>
                )}
              </nav>
              <MaskedText
                as="h1"
                trigger="mount"
                text={post.title}
                className="mt-4 font-display text-[clamp(2.25rem,1.5rem+2.6vw,3.75rem)] leading-[1.08] tracking-[-0.02em] text-balance"
              />
              {post.excerpt && (
                <p
                  className="enter mt-6 max-w-[54ch] text-pretty text-base leading-8 text-white/80 md:text-lg"
                  style={delay(160)}
                >
                  {post.excerpt}
                </p>
              )}
              <div
                className="enter mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-white/75"
                style={delay(240)}
              >
                {post.publishedAt && (
                  <time dateTime={post.publishedAt.toISOString()}>
                    {formatArticleDate(post.publishedAt)}
                  </time>
                )}
                <span>{minutes} menit baca</span>
                {post.authorName && <span>Oleh {post.authorName}</span>}
              </div>
            </div>

            {/* Di desktop menempel ke tepi kanan layar dan mulai di bawah header:
                teks menu putih tidak terbaca di atas sampul terang. */}
            <div className="relative -mx-6 aspect-[8/5] md:-mx-10 lg:col-span-5 lg:mx-0 lg:aspect-auto">
              <div className="absolute inset-0 overflow-hidden lg:top-20 lg:right-[min(-2.5rem,calc((1200px-100vw)/2-2.5rem))]">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                    alt=""
                    fill
                    preload
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <ArticleCover slug={post.slug} category={post.categoryName} />
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="bg-canvas text-ink">
          <div className="mx-auto grid max-w-[1200px] gap-x-12 px-6 pb-20 pt-10 md:px-10 md:pb-28 lg:grid-cols-12 lg:pt-20">
            {hasToc && (
              <>
                <details className="group mb-12 border-y border-hairline lg:hidden">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
                    Daftar isi
                    <span
                      aria-hidden
                      className="text-xl font-normal text-brass-ink transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <nav aria-label="Daftar isi">
                    <ArticleToc headings={headings} className="pb-5" />
                  </nav>
                </details>
                <aside className="hidden lg:col-span-4 lg:block">
                  <nav
                    aria-label="Daftar isi"
                    className="sticky top-28 max-h-[calc(100dvh-8rem)] max-w-72 overflow-y-auto"
                  >
                    <p className="eyebrow mb-4">Daftar isi</p>
                    <ArticleToc headings={headings} />
                  </nav>
                </aside>
              </>
            )}
            <div
              className={
                hasToc
                  ? "min-w-0 lg:col-span-8"
                  : "min-w-0 lg:col-span-8 lg:col-start-3"
              }
            >
              <div className="max-w-[68ch]">
                <div id="isi-artikel">
                  <ArticleContent html={post.content} />
                </div>
                <ArticleSources meta={meta} className="mt-16" />
              </div>
            </div>
          </div>
        </div>
      </article>

      <Section tone="forest" className="relative isolate overflow-hidden">
        <ContourField tone="forest" className="bg-white/8" />
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <MaskedText
              text="Masih ada yang belum jelas?"
              className="font-display text-h2 max-w-[20ch] text-balance"
            />
            <p className="mt-5 max-w-[52ch] text-pretty text-base leading-8 text-white/80">
              Ceritakan kondisi tanah Anda lewat WhatsApp. Judul artikel ini
              sudah kami tulis di pesan pembuka.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <WhatsAppButton
              variant="light"
              message={`Halo PKP, saya membaca artikel "${post.title}" dan ingin bertanya tentang kondisi tanah saya.`}
            >
              Tanya soal topik ini
            </WhatsAppButton>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="canvas">
          <SectionHead title="Baca juga" />
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, i) => (
              <li key={item.id}>
                <Reveal delay={i * 0.08} className="h-full">
                  <ArticleCard post={toPostPreview(item)} />
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <JsonLd data={jsonLd} />
    </main>
  );
}
