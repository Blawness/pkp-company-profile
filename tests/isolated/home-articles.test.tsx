/** Diisolasi karena mock.module berlaku global; lihat api-ai-security.test.ts. */
import { beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { render, screen } from "../test-utils";

let list: () => Promise<unknown[]> = async () => [];
mock.module("@/lib/articles", () => ({ listPublishedArticles: () => list() }));
const { HomeArticles } = await import("@/components/home/HomeArticles");

const article = (id: number) => ({
  id,
  title: `Artikel ${id}`,
  slug: `artikel-${id}`,
  excerpt: null,
  categoryName: "Sertipikat & Hak",
});

describe("HomeArticles", () => {
  beforeEach(() => {
    list = async () => [];
  });

  test("disappears when nothing is published", async () => {
    expect(await HomeArticles()).toBeNull();
  });

  test("disappears when the query fails", async () => {
    const log = spyOn(console, "error").mockImplementation(() => {});
    list = async () => {
      throw new Error("db down");
    };
    expect(await HomeArticles()).toBeNull();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  test("shows only the three newest, linked to their pages", async () => {
    list = async () => [1, 2, 3, 4].map(article);
    render(await HomeArticles());
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings.map((h: HTMLElement) => h.textContent)).toEqual([
      "Artikel 1",
      "Artikel 2",
      "Artikel 3",
    ]);
    expect(headings[0].querySelector("a")?.getAttribute("href")).toBe(
      "/artikel/artikel-1",
    );
  });
});
