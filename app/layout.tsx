import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/site/Navbar";
import "./globals.css";

// Font for the StudyLens design restyle (design/*.png). Only exposed as a CSS
// variable here (not applied globally) so it doesn't affect other pages.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kanso",
  description: "Turn focused hours into real progress.",
};

// Sets data-theme before first paint so returning users never see a flash of
// the wrong theme. Default is dark (matches :root in globals.css).
const THEME_SCRIPT = `
(function () {
  var KEY = "kanso-theme";
  try {
    var stored = localStorage.getItem(KEY);
    var theme = stored || "dark";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${jakarta.variable}`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
