import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { render, screen } from "./test-utils";
import { Reveal } from "@/components/animations/Reveal";
import { MaskedText } from "@/components/animations/MaskedText";
import { PageTransition } from "@/components/animations/PageTransition";

describe("Reveal", () => {
  test("always renders its children", () => {
    render(
      <Reveal>
        <p>isi penting</p>
      </Reveal>,
    );
    expect(screen.getByText("isi penting")).toBeInTheDocument();
  });
});

describe("MaskedText", () => {
  test("renders the full text as one accessible string", () => {
    render(<MaskedText as="h1" text="Kepastian Hukum Atas Tanah" />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toBe("Kepastian Hukum Atas Tanah");
  });

  test("splits into per-word masks for the stagger", () => {
    const { container } = render(<MaskedText as="h2" text="Tiga Pilar" />);
    expect(container.querySelectorAll("[data-word]").length).toBe(2);
  });

  test("keeps the heading class on the element itself", () => {
    render(<MaskedText as="h2" text="Judul" className="font-display" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.className).toContain("font-display");
  });
});

/**
 * Regression guard for the ways these components went blank before: content
 * rendered at opacity 0 until hydration, and a scroll trigger attached to a
 * word whose clipped rect can never intersect. The resting state must be the
 * finished state, and only `data-reveal` on the unclipped element may hide it.
 */
describe("reveal contract", () => {
  const realObserver = globalThis.IntersectionObserver;
  const realRect = Element.prototype.getBoundingClientRect;
  let observed: Element[];
  let enter: () => void;
  let top: number;

  beforeEach(() => {
    observed = [];
    top = 5000;
    Element.prototype.getBoundingClientRect = () => new DOMRect(0, top, 10, 10);
    globalThis.IntersectionObserver = class {
      constructor(callback: IntersectionObserverCallback) {
        enter = () =>
          callback(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
      }
      observe(el: Element) {
        observed.push(el);
      }
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    globalThis.IntersectionObserver = realObserver;
    Element.prototype.getBoundingClientRect = realRect;
  });

  test("server HTML is already in its final state", () => {
    const html = renderToStaticMarkup(
      <PageTransition>
        <MaskedText as="h1" text="Urusan tanah" />
        <Reveal>isi</Reveal>
      </PageTransition>,
    );
    expect(html).not.toContain("data-reveal");
    expect(html).not.toContain("opacity:0");
    expect(html).not.toContain("page-enter");
  });

  test("below the fold it waits, then plays once scrolled in", () => {
    render(<MaskedText as="h2" text="Judul Panjang" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.getAttribute("data-reveal")).toBe("wait");
    // The heading, never a word clipped by its own mask.
    expect(observed).toEqual([heading]);
    act(() => enter());
    expect(heading.getAttribute("data-reveal")).toBe("play");
  });

  test("anything already on screen is left alone", () => {
    top = 100;
    render(<MaskedText as="h2" text="Judul" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.hasAttribute("data-reveal")).toBe(false);
    expect(observed).toEqual([]);
  });

  test("the mount trigger is CSS only and needs no observer", () => {
    const { container } = render(
      <MaskedText as="h1" text="Urusan tanah" trigger="mount" />,
    );
    expect(observed).toEqual([]);
    expect(container.querySelectorAll(".enter-word").length).toBe(2);
  });
});

describe("MaskedText typography", () => {
  test("word gaps live outside the mask, not inside it", () => {
    // A trailing space inside an inline-block mask is stripped by CSS
    // white-space handling, so words collide unpredictably.
    const { container } = render(
      <MaskedText as="h2" text="Konsultasi Pertanahan" />,
    );
    const masks = [...container.querySelectorAll("[data-word]")];

    expect(masks.length).toBe(2);
    for (const mask of masks) {
      expect(mask.textContent).toBe(mask.textContent?.trim());
    }
  });

  test("the heading still reads as one spaced sentence", () => {
    render(<MaskedText as="h2" text="Konsultasi Pertanahan Tanah" />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.textContent).toBe("Konsultasi Pertanahan Tanah");
  });

  test("mask leaves room for descenders instead of shearing them", () => {
    const { container } = render(<MaskedText as="h2" text="Pengurusan" />);
    const mask = container.querySelector("[data-word]") as HTMLElement;
    // padding-bottom (with a matching negative margin) is what keeps the
    // tails of g/y/p inside the visible box.
    expect(mask.className).toContain("pb-[0.2em]");
    expect(mask.className).toContain("-mb-[0.2em]");
  });
});
