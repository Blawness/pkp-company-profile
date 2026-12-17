import { describe, expect, mock, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ArticleIndex } from "@/components/article/ArticleIndex";
import { ArticleSources } from "@/components/article/ArticleSources";
import { prepareArticle } from "@/components/article/article-html";
import { pickRelated } from "@/components/article/post-preview";
import { getArticleMeta } from "@/lib/article-meta";
import type { ArticlePreview } from "@/lib/articles";
import {
  approvalProblems,
  isLocalHost,
  readArticleFiles,
} from "@/scripts/import-articles";
import * as navigation from "next/navigation";
import { render, screen } from "./test-utils";

mock.module("next/navigation", () => ({
  ...navigation,
  useSearchParams: () => new URLSearchParams("kategori=regulasi"),
}));

describe("prepareArticle", () => {
  test("gives every h2 a unique id and lists it", () => {
    const { html, headings } = prepareArticle(
      "<h2>Syarat &amp; biaya</h2><p>a</p><h2>Syarat &amp; biaya</h2><h2>???</h2>",
    );
    expect(headings).toEqual([
      { id: "syarat-biaya", text: "Syarat & biaya" },
      { id: "syarat-biaya-2", text: "Syarat & biaya" },
      { id: "bagian", text: "???" },
    ]);
    for (const { id } of headings) expect(html).toContain(`<h2 id="${id}">`);
  });

  test("keeps tables but nothing dangerous", () => {
    const { html } = prepareArticle(
      '<table onclick="x()"><tr><td style="a">1<script>x()</script><img src="x" onerror="x()"></td></tr></table></td><p onclick="x()">b</p>',
    );
    expect(html).toContain("<table><tr><td>1");
    expect(html).not.toMatch(/script|onclick|onerror|style/);
    expect(html.match(/<\/td>/g)).toHaveLength(1);
  });

  test("a table tag hidden in a link cannot rebuild a javascript: URL", () => {
    for (const href of [
      "java<tr>script:alert(1)",
      "java\uE000tr\uE001script:alert(1)",
    ]) {
      const { html } = prepareArticle(`<a href="${href}">x</a>`);
      expect(html).not.toContain("javascript:");
    }
  });

  test("accepts an article without content", () => {
    expect(prepareArticle(null)).toEqual({
      html: "",
      headings: [],
      minutes: 1,
    });
  });
});

/** Artikel yang belum disetujui tidak ikut repo, jadi di CI folder ini bisa kosong. */
const files = await readArticleFiles("content/articles").catch(
  (error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  },
);

const post = (slug: string, categorySlug: string | null) =>
  ({ slug, categorySlug }) as ArticlePreview;

describe("pickRelated", () => {
  const posts = [
    post("a", "x"),
    post("b", null),
    post("c", "y"),
    post("d", "x"),
  ];
  const slugs = (current: ArticlePreview, limit?: number) =>
    pickRelated(posts, current, limit).map((p) => p.slug);

  test("puts the same category first and never the article itself", () => {
    expect(slugs(post("a", "x"))).toEqual(["d", "b", "c"]);
    expect(slugs(post("a", "x"), 1)).toEqual(["d"]);
  });

  test("does not treat two uncategorised articles as related", () => {
    expect(slugs(post("z", null))).toEqual(["a", "b", "c"]);
  });
});

describe("article sources", () => {
  test("reads content/articles without the review notes", async () => {
    for (const { slug, legalRefs } of files) {
      const meta = await getArticleMeta(slug);
      expect(meta?.legalRefs).toEqual(legalRefs);
      expect(meta).not.toHaveProperty("reviewNotes");
    }
    expect(await getArticleMeta("tidak-ada")).toBeNull();
  });

  test("marks unverified references and always shows the disclaimer", () => {
    const { rerender } = render(
      <ArticleSources
        meta={{
          instagram: ["https://www.instagram.com/p/abc/"],
          instagramDate: "2026-03-31",
          legalRefs: [
            {
              ref: "PP 1",
              status: "terverifikasi",
              source: "https://a.go.id/",
            },
            { ref: "PP 2", status: "perlu_verifikasi", source: null },
          ],
        }}
      />,
    );
    expect(screen.getAllByText(/belum dicocokkan/i)).toHaveLength(1);
    expect(screen.getByText(/31 Maret 2026/)).toBeInTheDocument();

    rerender(<ArticleSources meta={null} />);
    expect(screen.queryByText("Dasar hukum")).toBeNull();
    expect(screen.getByText(/bukan nasihat hukum/)).toBeInTheDocument();
  });
});

test("index filters by ?kategori= and links to every category", () => {
  const item = (id: string, category: string, categorySlug: string) => ({
    _id: id,
    title: id,
    slug: { current: id },
    category,
    categorySlug,
  });
  render(
    <ArticleIndex
      posts={[item("a", "Regulasi", "regulasi"), item("b", "Pajak", "pajak")]}
    >
      <h1>Artikel</h1>
    </ArticleIndex>,
  );
  const link = (name: RegExp) => screen.getByRole("link", { name });
  expect(link(/^Regulasi/).getAttribute("aria-current")).toBe("true");
  expect(link(/^Pajak/).getAttribute("href")).toBe("/artikel?kategori=pajak");
  expect(screen.getAllByRole("article")).toHaveLength(1);
});

describe("import-articles", () => {
  test("no committed article carries review notes", async () => {
    const tracked = execFileSync("git", ["ls-files", "content/articles"], {
      encoding: "utf8",
    });
    for (const name of tracked.split("\n").filter(Boolean)) {
      expect(await readFile(name, "utf8")).not.toContain("reviewNotes");
    }
  });

  test("rejects a disallowed tag, an unsafe link and a mismatched slug", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "artikel-"));
    const good = {
      slug: "contoh",
      title: "Contoh artikel",
      excerpt: "Ringkas.",
      category: "Regulasi",
      metaTitle: "Contoh",
      metaDescription: "Contoh.",
      instagram: [],
      instagramDate: "2026-12-16",
      legalRefs: [],
      html: '<p><a href="https://www.atrbpn.go.id/">a</a> <a href="/kontak">b</a></p>',
    };
    const write = (name: string, file: object) =>
      writeFile(path.join(dir, name), JSON.stringify(file));
    await write("contoh.json", good);
    expect(await readArticleFiles(dir)).toHaveLength(1);

    await write("lain.json", good);
    await write("contoh.json", {
      ...good,
      html: '<img src=x><a href="javascript:alert(1)">x</a><a href="//a.id">y</a>',
    });
    const error = await readArticleFiles(dir).catch((e: Error) => e.message);
    expect(error).toContain("lain.json: slug");
    expect(error).toContain("<img>");
    expect(error).toContain('href "javascript:alert(1)"');
    expect(error).toContain('href "//a.id"');
  });

  test("only existing drafts can be approved", () => {
    const rows = [
      { slug: "a", status: "draft" },
      { slug: "b", status: "published" },
    ];
    expect(approvalProblems(["a"], rows)).toEqual([]);
    expect(approvalProblems(["a", "b", "c"], rows)).toEqual([
      "b: status published",
      "c: tidak ada di database",
    ]);
  });

  test("only localhost counts as local", () => {
    expect(isLocalHost(["localhost"])).toBe(true);
    expect(isLocalHost(["127.0.0.1"])).toBe(true);
    expect(isLocalHost(["localhost", "db.example.com"])).toBe(false);
    expect(isLocalHost(["localhost.example.com"])).toBe(false);
  });
});
