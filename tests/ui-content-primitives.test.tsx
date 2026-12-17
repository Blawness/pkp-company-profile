import { expect, test, describe } from "bun:test";
import { render, screen } from "./test-utils";
import React from "react";
import { Button } from "@/components/ui/Button";
import { StatBlock } from "@/components/ui/StatBlock";

describe("Button", () => {
  test("renders a link with the given href", () => {
    render(<Button href="/kontak">Hubungi</Button>);
    const link = screen.getByRole("link", { name: "Hubungi" });
    expect(link.getAttribute("href")).toBe("/kontak");
  });

  test("solid variant is a pill, never a shadowed box", () => {
    render(<Button href="/kontak">Hubungi</Button>);
    const link = screen.getByRole("link", { name: "Hubungi" });
    expect(link.className).toContain("rounded-full");
    expect(link.className).not.toContain("shadow");
  });

  test("link variant renders without a filled background", () => {
    render(
      <Button href="/layanan" variant="link">
        Lihat
      </Button>,
    );
    const link = screen.getByRole("link", { name: /Lihat/ });
    expect(link.className).not.toContain("rounded-full");
  });
});

describe("StatBlock", () => {
  test("renders nothing when credentials are not yet confirmed", () => {
    const { container } = render(<StatBlock />);
    expect(container.innerHTML).toBe("");
  });

  test("renders nothing for an empty item list", () => {
    const { container } = render(<StatBlock items={[]} />);
    expect(container.innerHTML).toBe("");
  });

  test("renders values and labels when items are supplied", () => {
    render(
      <StatBlock
        items={[
          { value: "500+", label: "Bidang tanah" },
          { value: "2015", label: "Berdiri" },
        ]}
      />,
    );
    expect(screen.getByText("500+")).toBeInTheDocument();
    expect(screen.getByText("Bidang tanah")).toBeInTheDocument();
    expect(screen.getByText("2015")).toBeInTheDocument();
  });
});
