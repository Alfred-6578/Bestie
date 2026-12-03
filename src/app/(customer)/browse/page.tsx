import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseScreen } from "@/components/browse/BrowseScreen";

export const metadata: Metadata = { title: "Browse · Bestie" };

// useSearchParams needs a Suspense boundary so the page shell can still be prerendered.
export default function BrowsePage() {
  return (
    <Suspense>
      <BrowseScreen />
    </Suspense>
  );
}
