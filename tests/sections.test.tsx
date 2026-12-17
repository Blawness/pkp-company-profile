import { expect, test, describe } from "bun:test";
import { render, screen } from "./test-utils";
import React from "react";
import { HomeHeroSection } from "@/components/sections/HomeHeroSection";
import {
  OrganizationChart,
  type OrgNode,
} from "@/components/sections/OrganizationChart";

describe("Section Components", () => {
  describe("HomeHeroSection", () => {
    test("renders title, subtitle, and both calls to action", () => {
      render(<HomeHeroSection />);
      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading.textContent).toBe("Urusan tanah butuh presisi.");
      expect(screen.getByText(/Kami mengukur bidangnya/)).toBeInTheDocument();
      expect(
        screen
          .getByRole("link", { name: "Konsultasi via WhatsApp" })
          .getAttribute("href"),
      ).toStartWith("https://wa.me/6285117120014?text=");
      expect(
        screen
          .getByRole("link", { name: "Lihat layanan" })
          .getAttribute("href"),
      ).toBe("/layanan");
    });

    test("does not wait for JavaScript to show the headline", () => {
      render(<HomeHeroSection />);
      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading.outerHTML).not.toContain("opacity");
      expect(heading.outerHTML).not.toContain("data-reveal");
    });
  });

  describe("OrganizationChart", () => {
    const chart: OrgNode = {
      title: "Direktur Utama",
      children: [
        { title: "Divisi Legal", children: [{ title: "Legal Officer" }] },
      ],
    };

    test("renders divisions as hairline nodes without cards", () => {
      const { container } = render(<OrganizationChart data={chart} />);
      expect(container.innerHTML).not.toContain("rounded-2xl");
      expect(container.innerHTML).not.toContain("shadow");
      expect(container.innerHTML).not.toContain("dark:");
    });

    test("renders every node in the tree", () => {
      render(<OrganizationChart data={chart} />);
      expect(screen.getByText("Direktur Utama")).toBeInTheDocument();
      expect(screen.getByText("Divisi Legal")).toBeInTheDocument();
      expect(screen.getByText("Legal Officer")).toBeInTheDocument();
    });
  });
});
