/**
 * Article query helpers. Read published articles from Postgres for the
 * public site.
 *
 * Status semantics (mirrors admin-kit's built-in `articles.status`):
 *   - "draft"    : visible only via the /api/draft?slug=… preview
 *   - "published": visible to the public
 *
 * `publishedAt` is a timestamp; we use it to ORDER BY most-recent.
 * Slug is the public-facing identifier.
 */
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { articles, users, categories } from "@blawness/admin-kit/schema";

export type ArticlePreview = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  categoryName: string | null;
  categorySlug: string | null;
  authorName: string | null;
};

export type ArticleDetail = ArticlePreview & {
  content: string | null; // Tiptap HTML
  metaTitle: string | null;
  metaDescription: string | null;
  ogImage: string | null;
};

const previewColumns = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  excerpt: articles.excerpt,
  coverImageUrl: articles.coverImageUrl,
  publishedAt: articles.publishedAt,
  categoryName: categories.name,
  categorySlug: categories.slug,
  authorName: users.name,
};

/**
 * List published articles, newest first.
 *
 * shortcut: no paging, the index filters the whole list in the browser; add
 * paging once there are more than ~60 published articles.
 */
export async function listPublishedArticles(): Promise<ArticlePreview[]> {
  return db
    .select(previewColumns)
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(
      and(eq(articles.status, "published"), isNotNull(articles.publishedAt)),
    )
    .orderBy(desc(articles.publishedAt));
}

/**
 * Article fetch that respects Next.js Draft Mode. When `preview` is true,
 * any status is returned (so editors can preview drafts). When false,
 * only `published` rows are returned.
 *
 * Used by the public detail page so admins get a working preview via the
 * admin-kit article screen.
 */
export async function getArticleBySlugForRender(
  slug: string,
  preview: boolean,
): Promise<ArticleDetail | null> {
  const rows = await db
    .select({
      ...previewColumns,
      content: articles.content,
      metaTitle: articles.metaTitle,
      metaDescription: articles.metaDescription,
      ogImage: articles.ogImage,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(
      and(
        eq(articles.slug, slug),
        preview ? undefined : eq(articles.status, "published"),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

/** Slug + last edit of everything the public index lists, for the sitemap. */
export async function listArticleSitemapEntries() {
  return db
    .select({ slug: articles.slug, updatedAt: articles.updatedAt })
    .from(articles)
    .where(
      and(eq(articles.status, "published"), isNotNull(articles.publishedAt)),
    );
}
