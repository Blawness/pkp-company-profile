/**
 * Memasukkan content/articles/*.json ke tabel `articles` pada DATABASE_URL.
 *
 *   bun scripts/import-articles.ts            dry-run: hanya menampilkan rencana
 *   bun scripts/import-articles.ts --write --author <email>
 *                                             menulis sebagai draft
 *   bun scripts/import-articles.ts --write --author <email> --publish
 *                                             langsung terbit; hanya localhost
 *   bun scripts/import-articles.ts --approve <slug,slug> [--write]
 *                                             menerbitkan draft yang sudah
 *                                             disetujui reviewer legal
 *
 * Opsi: --dir <folder> (bawaan content/articles); --host <host> wajib sama
 * dengan host database bila --write menuju database selain localhost, karena
 * Bun memuat .env sendiri. Artikel yang slug-nya sudah ada selalu dilewati.
 *
 * Artikel bertabel diterbitkan lewat --approve, bukan "Ajukan Review" di CMS:
 * tombol itu menyimpan ulang isi dan admin-kit membuang semua tag tabel.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { articles, categories, users } from "@blawness/admin-kit/schema";
import { and, asc, eq, inArray, or } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";
import { articleFileSchema, slugify } from "@/lib/article-meta";

/** Baca dan periksa semua berkas; satu saja yang salah menggagalkan semuanya. */
export async function readArticleFiles(dir: string) {
  const names = (await readdir(dir)).filter((n) => n.endsWith(".json")).sort();
  const errors: string[] = [];
  const files = [];
  for (const name of names) {
    try {
      const raw = await readFile(path.join(dir, name), "utf8");
      const file = articleFileSchema.parse(JSON.parse(raw));
      if (`${file.slug}.json` !== name)
        throw new Error(`slug "${file.slug}" tidak sama dengan nama berkas`);
      files.push(file);
    } catch (error) {
      const reason =
        error instanceof z.ZodError
          ? z.prettifyError(error)
          : (error as Error).message;
      errors.push(`${name}: ${reason}`);
    }
  }
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return files;
}

export const isLocalHost = (hosts: string[]) =>
  hosts.every((host) => host === "localhost" || host === "127.0.0.1");

/** Slug yang tidak bisa diterbitkan, dengan alasannya. */
export const approvalProblems = (
  slugs: string[],
  rows: { slug: string; status: string | null }[],
) =>
  slugs.flatMap((slug) => {
    const row = rows.find((r) => r.slug === slug);
    if (!row) return [`${slug}: tidak ada di database`];
    return row.status === "draft" ? [] : [`${slug}: status ${row.status}`];
  });

/** Hanya mengubah status dan tanggal terbit; isi artikel tidak disentuh. */
async function approve(
  db: PostgresJsDatabase,
  slugs: string[],
  write: boolean,
) {
  await db.transaction(async (tx) => {
    const rows = await tx
      .select({ slug: articles.slug, status: articles.status })
      .from(articles)
      .where(inArray(articles.slug, slugs));
    const problems = approvalProblems(slugs, rows);
    if (problems.length > 0) throw new Error(problems.join("\n"));
    if (write)
      await tx
        .update(articles)
        .set({ status: "published", publishedAt: new Date() })
        .where(
          and(inArray(articles.slug, slugs), eq(articles.status, "draft")),
        );
  });
  for (const slug of slugs)
    console.log(`${write ? "terbit" : "akan terbit"}  ${slug}`);
  if (!write) console.log("\nDry-run. Tambahkan --write untuk menerbitkan.");
}

async function main() {
  const { values: args } = parseArgs({
    options: {
      write: { type: "boolean", default: false },
      publish: { type: "boolean", default: false },
      dir: { type: "string", default: "content/articles" },
      author: { type: "string" },
      approve: { type: "string" },
      host: { type: "string" },
    },
  });

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi.");
  const client = postgres(url, { prepare: false, max: 1 });

  try {
    // Dibaca dari klien, bukan dari teks URL: inilah host yang benar dihubungi.
    const { host, database } = client.options;
    if (args.publish && !isLocalHost(host))
      throw new Error(
        `--publish ditolak: host database adalah ${host.join(", ")}, bukan localhost.`,
      );
    if (args.write && !isLocalHost(host) && args.host !== host.join(","))
      throw new Error(
        `--write ke database selain localhost perlu --host ${host.join(",")}.`,
      );

    const db = drizzle(client);
    if (args.approve !== undefined) {
      const slugs = args.approve.split(",").map((slug) => slug.trim());
      console.log(`Database : ${database} di ${host.join(", ")}\n`);
      await approve(db, slugs, args.write);
      return;
    }

    // Nama penulis tampil ke publik, jadi tidak boleh ditebak saat menulis.
    if (args.write && !args.author)
      throw new Error("--write perlu --author <email>.");
    const files = await readArticleFiles(args.dir);
    const [author] = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(args.author ? eq(users.email, args.author) : undefined)
      .orderBy(asc(users.id))
      .limit(1);
    if (!author)
      throw new Error(
        args.author
          ? `Pengguna ${args.author} tidak ada.`
          : "Belum ada pengguna untuk dijadikan penulis.",
      );

    console.log(`Database : ${database} di ${host.join(", ")}`);
    console.log(`Penulis  : ${author.email}`);
    console.log(`Status   : ${args.publish ? "published" : "draft"}\n`);

    let added = 0;
    await db.transaction(async (tx) => {
      const known = new Set(
        (await tx.select({ slug: articles.slug }).from(articles)).map(
          (row) => row.slug,
        ),
      );

      for (const file of files) {
        if (known.has(file.slug)) {
          console.log(`lewati  ${file.slug} (sudah ada)`);
          continue;
        }
        if (args.write) {
          const category = {
            name: file.category,
            slug: slugify(file.category),
          };
          await tx.insert(categories).values(category).onConflictDoNothing();
          const [{ id: categoryId }] = await tx
            .select({ id: categories.id })
            .from(categories)
            .where(
              or(
                eq(categories.name, category.name),
                eq(categories.slug, category.slug),
              ),
            )
            .limit(1);
          const inserted = await tx
            .insert(articles)
            .values({
              title: file.title,
              slug: file.slug,
              excerpt: file.excerpt,
              content: file.html,
              metaTitle: file.metaTitle,
              metaDescription: file.metaDescription,
              categoryId,
              authorId: author.id,
              status: args.publish ? "published" : "draft",
              publishedAt: args.publish ? new Date(file.instagramDate) : null,
            })
            // Pagar kedua bila slug yang sama masuk di antara baca dan tulis.
            .onConflictDoNothing({ target: articles.slug })
            .returning({ id: articles.id });
          if (inserted.length === 0) {
            console.log(`lewati  ${file.slug} (sudah ada)`);
            continue;
          }
        }
        added += 1;
        console.log(`${args.write ? "tambah" : "akan  "}  ${file.slug}`);
      }
    });

    console.log(
      args.write
        ? `\n${added} artikel ditambahkan, ${files.length - added} dilewati.`
        : `\nDry-run: ${added} akan ditambahkan, ${files.length - added} dilewati. Tambahkan --write untuk menulis.`,
    );
  } finally {
    await client.end();
  }
}

if (import.meta.main) {
  main().catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
