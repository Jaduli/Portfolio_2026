import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jade Pitkänen — Student Developer",
  description:
    "A bilingual portfolio of Jade Pitkänen's software development studies, projects, and interests.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
