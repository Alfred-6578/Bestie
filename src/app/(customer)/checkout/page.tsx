import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutScreen } from "@/components/checkout/CheckoutScreen";

export const metadata: Metadata = { title: "Checkout · Bestie" };

export default function CheckoutPage() {
  // CheckoutScreen reads ?kitchen=, so it renders on the client behind a Suspense boundary.
  return (
    <Suspense>
      <CheckoutScreen />
    </Suspense>
  );
}
