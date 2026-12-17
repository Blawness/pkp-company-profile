/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-require-imports */
import "@testing-library/jest-dom";
import { mock, afterEach } from "bun:test";
import React from "react";

// Pre-load RTL so it can register its own cleanup hooks correctly
const rtl = require("@testing-library/react");

afterEach(() => {
  rtl.cleanup();
});

// Mock next-intl
mock.module("next-intl", () => ({
  useLocale: () => "id",
  useTranslations: (namespace: string) => (key: string) =>
    `${namespace}.${key}`,
  NextIntlClientProvider: ({ children }: { children: React.ReactNode }) =>
    children,
}));

// Mock next-themes
mock.module("next-themes", () => ({
  useTheme: () => ({
    theme: "dark",
    setTheme: () => {},
    resolvedTheme: "dark",
  }),
}));

// Mock routing
mock.module("@/i18n/routing", () => ({
  useRouter: () => ({
    replace: () => {},
    push: () => {},
  }),
  usePathname: () => "/",
  Link: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  redirect: () => {},
  getPathname: () => "/",
  routing: {
    locales: ["id", "en"],
    defaultLocale: "id",
  },
}));
