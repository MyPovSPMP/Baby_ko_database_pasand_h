import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyLens",
  description: "Snap a page, get instant feedback.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
