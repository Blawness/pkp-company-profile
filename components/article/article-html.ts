import { cache } from "react";
import { sanitizeHtml } from "@blawness/admin-kit";
import { slugify } from "@/lib/article-meta";

export type ArticleHeading = { id: string; text: string };

/* sanitizeHtml dari admin-kit membuang semua tag tabel. Tag tabel disamarkan
   dulu sebagai teks, tanpa atribut, lalu dikembalikan setelah pembersihan.
   Hanya nama di daftar ini yang bisa kembali, jadi tidak ada yang lolos. */
const TABLE_TAGS = "table|thead|tbody|tr|th|td";
const TABLE_TAG = new RegExp(`<(/?(?:${TABLE_TAGS}))(?:\\s[^>]*)?>`, "gi");
const MASKED_TAG = new RegExp(`\uE000(/?(?:${TABLE_TAGS}))\uE001`, "gi");
const MASKED_TABLE = /\uE000table\uE001[\s\S]*?\uE000\/table\uE001/gi;

const toText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/**
 * HTML dari CMS menjadi HTML aman, dengan id pada tiap h2 untuk daftar isi.
 * Di-cache per permintaan: halaman dan `ArticleContent` sama-sama memanggilnya.
 */
export const prepareArticle = cache((html: string | null) => {
  const headings: ArticleHeading[] = [];
  const used = new Map<string, number>();

  const safe = sanitizeHtml((html ?? "").replace(TABLE_TAG, "\uE000$1\uE001"))
    // Penanda di dalam tag (misalnya di href) dibuang sendirian, sehingga
    // "java<tr>script:" tidak tersambung kembali setelah dibersihkan.
    .replace(/<[^>]*>/g, (tag) => tag.replace(/[\uE000\uE001]/g, ""))
    // Hanya tabel yang berpasangan utuh yang dibungkus; sisanya dibuang.
    .replace(
      MASKED_TABLE,
      (table) =>
        `<div class="article-table" role="region" aria-label="Tabel" tabindex="0" data-scroll-region>${table.replace(MASKED_TAG, "<$1>")}</div>`,
    )
    .replace(MASKED_TAG, "")
    .replace(/<h2>([\s\S]*?)<\/h2>/g, (whole, inner: string) => {
      const text = toText(inner);
      if (!text) return whole;
      const base = slugify(text) || "bagian";
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      const id = count === 1 ? base : `${base}-${count}`;
      headings.push({ id, text });
      return `<h2 id="${id}">${inner}</h2>`;
    });

  const words = toText(safe).split(" ").length;
  return {
    html: safe,
    headings,
    minutes: Math.max(1, Math.round(words / 200)),
  };
});
