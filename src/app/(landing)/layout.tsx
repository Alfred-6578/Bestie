import { DM_Sans } from "next/font/google";

// Landing-only body font (Bricolage, the display face, now loads in the root layout). latin-ext carries the naira sign.
const dmSans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin", "latin-ext"], display: "swap" });

export default function LandingLayout({ children }: LayoutProps<"/">) {
  return <div className={`landing ${dmSans.variable} min-h-screen`}>{children}</div>;
}
