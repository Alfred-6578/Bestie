import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Plus Jakarta Sans: chosen because it includes the naira sign (₦) and tabular numbers.
// latin-ext subset is where ₦ (U+20A6) lives, so it must stay included.
// vietnamese subset carries the Igbo dotted vowels (Ị ị Ọ ọ Ụ ụ) used in greetings.
// Browsers only download a subset when a page actually uses its characters.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
});

// Bricolage Grotesque: the display face for headings and big numbers, shared with the landing page
// (see --font-display in globals.css). latin-ext carries the naira sign.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bestyy",
  description: "Find affordable food near you in Enugu",
};

// viewportFit "cover" lets the bottom tabs respect the iPhone home-indicator safe area.
// Zoom is intentionally NOT disabled (accessibility).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3fbf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
