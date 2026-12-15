import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "PKP CMS",
  robots: { index: false, follow: false },
};

export default function AdminHtmlLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
