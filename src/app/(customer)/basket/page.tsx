import type { Metadata } from "next";
import { Suspense } from "react";
import { BasketScreen } from "@/components/basket/BasketScreen";

export const metadata: Metadata = { title: "Your basket · Bestyy" };

// useSearchParams (?kitchen=) needs a Suspense boundary.
export default function BasketPage() {
  return (
    <Suspense>
      <BasketScreen />
    </Suspense>
  );
}
