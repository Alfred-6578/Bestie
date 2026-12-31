import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

// Landing-only fonts. latin-ext carries the naira sign.
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin", "latin-ext"], display: "swap" });
const dmSans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin", "latin-ext"], display: "swap" });

export default function LandingLayout({ children }: LayoutProps<"/">) {
  return <div className={`landing ${bricolage.variable} ${dmSans.variable} min-h-screen`}>{children}</div>;
}
