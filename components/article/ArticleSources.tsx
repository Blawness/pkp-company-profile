import { cn } from "@/lib/cn";
import type { ArticleMeta } from "@/lib/article-meta";
import { formatArticleDate } from "./format-date";

const linkClass =
  "font-medium text-forest-700 underline decoration-forest-700/40 underline-offset-4 transition-colors hover:decoration-forest-700";

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/**
 * Penutup artikel: dasar hukum, catatan edukasi, dan post Instagram asal.
 * Artikel yang hanya ada di CMS (`meta` null) cukup menampilkan catatannya.
 */
export function ArticleSources({
  meta,
  className,
}: {
  meta: ArticleMeta | null;
  className?: string;
}) {
  const refs = meta?.legalRefs ?? [];
  const posts = meta?.instagram ?? [];

  return (
    <div className={cn("text-[0.9375rem] leading-7", className)}>
      {refs.length > 0 && (
        <section
          aria-labelledby="kotak-dasar-hukum"
          className="border border-hairline border-t-2 border-t-forest-700 bg-paper p-6 sm:p-8"
        >
          <h2 id="kotak-dasar-hukum" className="font-display text-2xl">
            Dasar hukum
          </h2>
          <ol className="mt-5">
            {refs.map(({ ref, status, source }, i) => (
              <li
                key={ref}
                className="grid grid-cols-[2rem_1fr] border-t border-hairline py-4 last:pb-0"
              >
                <span
                  aria-hidden
                  className="font-mono text-xs leading-7 text-brass-ink"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 wrap-break-word">
                  {ref}
                  {(source || status === "perlu_verifikasi") && (
                    <div className="mt-1 flex flex-wrap gap-x-5 text-sm">
                      {source && (
                        <a
                          href={source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          Buka di {hostOf(source)}
                        </a>
                      )}
                      {status === "perlu_verifikasi" && (
                        <span className="text-ink-muted">
                          Belum dicocokkan dengan sumber resmi
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <p
        className={cn(
          "border-l-2 border-marker pl-5 text-ink-muted",
          refs.length > 0 && "mt-8",
        )}
      >
        Artikel ini bersifat edukasi umum, bukan nasihat hukum untuk kasus
        tertentu.
      </p>

      {meta && posts.length > 0 && (
        <p className="mt-6 text-ink-muted">
          Dikembangkan dari post Instagram PKP,{" "}
          {formatArticleDate(meta.instagramDate)}:{" "}
          {posts.map((url, i) => (
            <span key={url}>
              {i > 0 && ", "}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {posts.length > 1 ? `lihat post ${i + 1}` : "lihat post"}
              </a>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
