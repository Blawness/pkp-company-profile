import type { CSSProperties } from "react";
import { draftMode } from "next/headers";
import { listPublishedArticles } from "@/lib/articles";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";
import { MaskedText } from "@/components/animations/MaskedText";
import { ArticleIndex } from "@/components/article/ArticleIndex";
import { toPostPreview } from "@/components/article/post-preview";
import { ContourField } from "@/components/survey/ContourField";
import { Section } from "@/components/ui/Section";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

// Force dynamic rendering so draftMode().isEnabled is respected on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const title = "Artikel";
  const description =
    "Artikel, wawasan, dan informasi terbaru seputar konsultasi pertanahan dari PT Presisi Konsulindo Prima.";
  return {
    title,
    description,
    openGraph: buildOpenGraph(locale, "artikel", { title, description }),
    alternates: buildAlternates(locale, "artikel"),
    robots: (await draftMode()).isEnabled ? { index: false } : undefined,
  };
}

export default async function ArtikelIndexPage() {
  const posts = await listPublishedArticles();

  return (
    <main>
      <ArticleIndex posts={posts.map(toPostPreview)}>
        <MaskedText
          as="h1"
          trigger="mount"
          text="Artikel pertanahan"
          className="font-display text-display max-w-[11ch] text-balance"
        />
        <p
          className="enter mt-6 max-w-[52ch] text-pretty text-base leading-8 text-white/80 md:text-lg"
          style={{ "--delay": "160ms" } as CSSProperties}
        >
          Sertipikat, jual beli, batas tanah, pajak, dan peraturan baru,
          dijelaskan dengan bahasa sehari-hari untuk pemilik dan calon pembeli
          tanah.
        </p>
      </ArticleIndex>

      <Section tone="forest" className="relative isolate overflow-hidden">
        <ContourField tone="forest" className="bg-white/8" />
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <MaskedText
              text="Belum menemukan jawabannya?"
              className="font-display text-h2 max-w-[20ch] text-balance"
            />
            <p className="mt-5 max-w-[52ch] text-pretty text-base leading-8 text-white/80">
              Ceritakan keadaan tanah Anda lewat WhatsApp: letaknya, dokumen
              yang Anda pegang, dan hal yang membingungkan.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <WhatsAppButton variant="light" />
          </div>
        </div>
      </Section>
    </main>
  );
}
