import { ArticleCard } from "@/app/components/sections/ArticleCard";
import { toPostPreview } from "@/components/article/post-preview";
import { Reveal } from "@/components/animations/Reveal";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { listPublishedArticles } from "@/lib/articles";

/** Tiga artikel terbaru. Hilang bila belum ada yang terbit atau query gagal. */
export async function HomeArticles() {
  const articles = await listPublishedArticles().catch((error: unknown) => {
    console.error("[beranda] gagal memuat artikel", error);
    return [];
  });
  if (articles.length === 0) return null;

  return (
    <Section tone="canvas">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead
          eyebrow="Artikel"
          title="Baca dulu sebelum melangkah"
          className="flex-1 basis-80"
        />
        <Button href="/artikel" variant="link">
          Semua artikel
        </Button>
      </div>
      <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
        {articles.slice(0, 3).map((article, i) => (
          <li key={article.id}>
            <Reveal delay={i * 0.1} className="h-full">
              <ArticleCard post={toPostPreview(article)} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
