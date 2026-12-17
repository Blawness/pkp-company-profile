import { z } from "zod";

/** Huruf kecil, angka, dan tanda hubung; dipakai untuk kategori dan id judul. */
export const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const webUrl = z.url({ protocol: /^https?$/ });

const metaShape = {
  instagram: z.array(webUrl.startsWith("https://www.instagram.com/")),
  instagramDate: z.iso.date(),
  legalRefs: z.array(
    z.object({
      ref: z.string().min(1),
      status: z.enum(["terverifikasi", "perlu_verifikasi"]),
      source: webUrl.nullable(),
    }),
  ),
};

const ALLOWED_TAGS = new Set(
  "p h2 h3 ul ol li strong em blockquote a table thead tbody tr th td".split(
    " ",
  ),
);

/** Isi lengkap `content/articles/<slug>.json`. Batas panjang mengikuti form admin. */
export const articleFileSchema = z.object({
  ...metaShape,
  slug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(3),
  excerpt: z.string().min(1).max(300),
  category: z.enum([
    "Sertipikat & Hak",
    "Jual Beli Tanah",
    "Pengukuran & Batas",
    "Regulasi",
    "Pajak & Biaya",
  ]),
  metaTitle: z.string().min(1).max(70),
  metaDescription: z.string().min(1).max(200),
  html: z
    .string()
    .min(1)
    .superRefine((html, ctx) => {
      for (const [, tag] of html.matchAll(/<\/?([a-z][a-z0-9-]*)/gi)) {
        if (!ALLOWED_TAGS.has(tag)) {
          ctx.addIssue({ code: "custom", message: `tag <${tag}> tidak boleh` });
        }
      }
      for (const [, href] of html.matchAll(/href\s*=\s*["']?([^"'\s>]*)/gi)) {
        if (!/^(https?:\/\/|mailto:|\/(?!\/))/.test(href)) {
          ctx.addIssue({
            code: "custom",
            message: `href "${href}" tidak boleh`,
          });
        }
      }
    }),
});

// `reviewNotes` sengaja tidak ikut: itu catatan untuk reviewer, bukan pembaca.
const articleMetaSchema = z.object(metaShape);

export type ArticleMeta = z.infer<typeof articleMetaSchema>;

/**
 * Dasar hukum dan tautan Instagram dari `content/articles/<slug>.json`, atau
 * null untuk artikel yang hanya ada di CMS. Lewat `import()` supaya berkasnya
 * ikut terbawa ke bundel server, tanpa membaca disk saat permintaan masuk.
 */
export async function getArticleMeta(
  slug: string,
): Promise<ArticleMeta | null> {
  const file = await import(
    // Folder ini tidak ikut repo sampai artikelnya disetujui (lihat .gitignore).
    /* turbopackOptional: true */ `../content/articles/${slug}.json`
  ).catch(() => null);
  return articleMetaSchema.safeParse(file?.default).data ?? null;
}
