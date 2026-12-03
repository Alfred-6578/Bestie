import type { Metadata } from "next";
import { BasketScreen } from "@/components/basket/BasketScreen";

export const metadata: Metadata = { title: "Your basket · Bestie" };

export default function BasketPage() {
  return <BasketScreen />;
}
