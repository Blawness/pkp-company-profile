import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { ArticleCover } from "@/components/article/ArticleCover";
import { ParcelDraw } from "@/components/survey/ParcelDraw";
import { whatsappUrl } from "@/lib/data/contact";
import { photos } from "@/lib/data/photos";

test("whatsappUrl encodes the opening message", () => {
  const url = new URL(whatsappUrl("Batas tanah & sertipikat?"));
  expect(url.origin + url.pathname).toBe("https://wa.me/6285117120014");
  expect(url.searchParams.get("text")).toBe("Batas tanah & sertipikat?");
});

describe("field photos", () => {
  for (const [name, photo] of Object.entries(photos)) {
    test(`${name} matches its file and carries no metadata`, async () => {
      const meta = await sharp(`public${photo.src}`).metadata();
      expect([meta.width, meta.height]).toEqual([photo.width, photo.height]);
      // EXIF dan XMP bisa memuat koordinat lahan klien.
      expect(meta.exif ?? meta.xmp ?? meta.iptc).toBeUndefined();
    });
  }
});

describe("ParcelDraw", () => {
  test("server HTML shows the finished parcel", () => {
    const html = renderToStaticMarkup(<ParcelDraw />);
    expect(html).not.toContain("data-reveal");
    for (const label of ["T1", "T2", "T3", "T4", "T5"]) {
      expect(html).toContain(`>${label}</text>`);
    }
  });

  test("progress scrubs, trigger=load plays from CSS", () => {
    const scrub = renderToStaticMarkup(<ParcelDraw progress={0.4} />);
    expect(scrub).toContain('data-reveal="scrub"');
    expect(scrub).toContain("--progress:0.4");
    expect(renderToStaticMarkup(<ParcelDraw trigger="load" />)).toContain(
      'data-reveal="play"',
    );
  });
});

describe("ArticleCover", () => {
  const cover = (slug: string, category?: string) =>
    renderToStaticMarkup(<ArticleCover slug={slug} category={category} />);

  test("is deterministic per slug and differs between slugs", () => {
    expect(cover("beda-ajb-dan-ppjb", "Regulasi")).toBe(
      cover("beda-ajb-dan-ppjb", "Regulasi"),
    );
    expect(cover("beda-ajb-dan-ppjb", "Regulasi")).not.toBe(
      cover("siklus-hak-guna-bangunan", "Regulasi"),
    );
  });

  test("an unknown or missing category still draws a cover", () => {
    expect(cover("a", "Lainnya")).toContain("<path");
    expect(cover("a")).toContain("<path");
  });
});
