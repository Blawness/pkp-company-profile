import type { ArticlePreview } from "@/lib/articles";
import type { IndexPost } from "./ArticleIndex";

/** Baris database menjadi data kartu, tanpa kolom yang tidak ditampilkan. */
export const toPostPreview = (post: ArticlePreview): IndexPost => ({
  _id: String(post.id),
  title: post.title,
  slug: { current: post.slug },
  excerpt: post.excerpt ?? undefined,
  publishedAt: post.publishedAt?.toISOString(),
  category: post.categoryName ?? undefined,
  categorySlug: post.categorySlug ?? undefined,
  coverImageUrl: post.coverImageUrl || undefined,
});

/** Artikel untuk dibaca setelah ini: yang sekategori dulu, lalu yang terbaru. */
export function pickRelated(
  posts: ArticlePreview[],
  current: Pick<ArticlePreview, "slug" | "categorySlug">,
  limit = 3,
) {
  const others = posts.filter((post) => post.slug !== current.slug);
  const isSame = (post: ArticlePreview) =>
    post.categorySlug !== null && post.categorySlug === current.categorySlug;
  return [
    ...others.filter(isSame),
    ...others.filter((post) => !isSame(post)),
  ].slice(0, limit);
}
