"use client";

import { useEffect } from "react";

/**
 * Melepas `tabindex` dari `[data-scroll-region]` yang isinya muat, supaya tidak
 * ada perhentian Tab yang tidak berguna. HTML server tetap memuat tabindex="0":
 * tanpa JavaScript area yang bergeser masih bisa dicapai dengan keyboard.
 */
export function ScrollRegionFocus() {
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        if (target.scrollWidth > target.clientWidth)
          target.setAttribute("tabindex", "0");
        else target.removeAttribute("tabindex");
      }
    });
    for (const el of document.querySelectorAll("[data-scroll-region]"))
      observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return null;
}
