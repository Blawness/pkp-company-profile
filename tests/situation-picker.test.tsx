import { describe, expect, test } from "bun:test";
import { fireEvent } from "@testing-library/react";
import { render, screen } from "./test-utils";
import { SituationPicker } from "@/components/home/SituationPicker";
import { services } from "@/lib/data/services";
import { situations } from "@/lib/data/situations";

const selected = () =>
  screen
    .getAllByRole("tab")
    .filter((tab: HTMLElement) => tab.getAttribute("aria-selected") === "true")
    .map((tab: HTMLElement) => tab.textContent);

describe("SituationPicker", () => {
  test("every tab controls a panel that stays in the HTML", () => {
    const { container } = render(<SituationPicker />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(5);
    for (const tab of tabs) {
      const panel = container.querySelector(
        `#${tab.getAttribute("aria-controls")}`,
      );
      expect(panel?.getAttribute("aria-labelledby")).toBe(tab.id);
    }
    expect(container.querySelectorAll('[data-active="true"]')).toHaveLength(1);
  });

  test("arrow keys, Home and End move the selection and wrap around", () => {
    render(<SituationPicker />);
    const list = screen.getByRole("tablist");
    const last = situations.length - 1;
    for (const [key, index] of [
      ["ArrowDown", 1],
      ["End", last],
      ["ArrowDown", 0],
      ["ArrowUp", last],
      ["Home", 0],
    ] as const) {
      fireEvent.keyDown(list, { key });
      expect(selected()).toEqual([situations[index].title]);
      expect(document.activeElement?.textContent).toBe(situations[index].title);
    }
  });

  test("clicking a situation shows its WhatsApp message and service", () => {
    const { container } = render(<SituationPicker />);
    const target = situations[1];
    fireEvent.click(screen.getByRole("tab", { name: target.title }));
    const links = [...container.querySelectorAll('[data-active="true"] a')].map(
      (a) => a.getAttribute("href"),
    );
    expect(links[0]).toContain(encodeURIComponent(target.message));
    expect(links[1]).toBe(`/layanan#${target.serviceId}`);
  });

  test("content names no article of law and links to real services", () => {
    expect(JSON.stringify(situations)).not.toMatch(
      /\bpasal\b|undang-undang|\bUU\b|\bPP\b|\bpasti\b|dijamin/i,
    );
    const ids = services.map(({ id }) => id);
    for (const { serviceId } of situations) expect(ids).toContain(serviceId);
  });
});
