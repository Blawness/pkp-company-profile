/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, describe, mock } from "bun:test";
import { render, screen } from "./test-utils";
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { company } from "@/lib/data/company";
import { instagramUrl, whatsappUrl } from "@/lib/data/contact";

const mockReplace = mock(() => {});
mock.module("@/i18n/routing", () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  usePathname: () => "/artikel/contoh",
  Link: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  routing: {
    locales: ["id"],
  },
}));

describe("Layout Components", () => {
  describe("Header", () => {
    test("renders the main navigation links", () => {
      render(<Header />);
      expect(screen.getAllByText("Common.nav.home").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Common.nav.contact").length).toBeGreaterThan(
        0,
      );
    });

    test("no longer renders a theme toggle", () => {
      const { container } = render(<Header />);
      const themeButton = container.querySelector(
        '[aria-label*="tema" i], [aria-label*="theme" i]',
      );
      expect(themeButton).toBeNull();
    });
  });

  test("Header marks the parent menu on a detail page and links WhatsApp", () => {
    const { container } = render(<Header />);
    const current = [...container.querySelectorAll("a[aria-current]")];
    expect(current.map((a) => a.getAttribute("href"))).toEqual(["/artikel"]);
    expect(container.querySelector(`a[href="${whatsappUrl()}"]`)).toBeTruthy();
  });

  describe("Footer", () => {
    test("renders contact details and menu links", () => {
      render(<Footer />);
      expect(screen.getByText("Common.footer.menu")).toBeInTheDocument();
      expect(screen.getAllByText("Common.nav.contact").length).toBeGreaterThan(
        0,
      );
    });

    test("phone and email are tappable links", () => {
      const { container } = render(<Footer />);
      const href = (scheme: string) =>
        container.querySelector(`a[href^="${scheme}"]`)?.getAttribute("href");
      expect(href("mailto:")).toBe(`mailto:${company.contact.email}`);
      // The dialled number must match the one printed on the page.
      expect(href("tel:")).toBe(
        `tel:+62${company.contact.phone.replace(/\D/g, "").slice(1)}`,
      );
    });

    test("links WhatsApp and Instagram", () => {
      const { container } = render(<Footer />);
      for (const url of [whatsappUrl(), instagramUrl]) {
        expect(container.querySelector(`a[href="${url}"]`)).toBeTruthy();
      }
    });

    test("hides legal credentials while they are unconfirmed", () => {
      const { container } = render(<Footer />);
      expect(container.textContent).not.toContain("NIB");
    });
  });
});
