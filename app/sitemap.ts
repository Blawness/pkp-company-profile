import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { listArticleSitemapEntries } from "@/lib/articles";
import { listPortfolioSitemapEntries } from "@/lib/portfolios";
import { localizedUrl } from "@/lib/seo/site";

// Read the CMS on every request so a newly published article shows up at once.
export const dynamic = "force-dynamic";

const routes = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "tentang-kami", changeFrequency: "monthly", priority: 0.7 },
  { path: "layanan", changeFrequency: "monthly", priority: 0.9 },
  { path: "kontak", changeFrequency: "monthly", priority: 0.8 },
  { path: "portofolio", changeFrequency: "monthly", priority: 0.7 },
  { path: "artikel", changeFrequency: "weekly", priority: 0.6 },
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, portfolios] = await Promise.all([
    listArticleSitemapEntries(),
    listPortfolioSitemapEntries(),
  ]);
  const url = (path: string) => localizedUrl(routing.defaultLocale, path);

  return [
    ...routes.map(({ path, ...rest }) => ({ url: url(path), ...rest })),
    ...articles.map((a) => ({
      url: url(`artikel/${a.slug}`),
      lastModified: a.updatedAt ?? undefined,
    })),
    ...portfolios.map((p) => ({
      url: url(`portofolio/${p.slug}`),
      lastModified: p.updatedAt,
    })),
  ];
}
