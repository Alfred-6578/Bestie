import type { Metadata } from "next";
import { OrdersScreen } from "@/components/orders/OrdersScreen";

export const metadata: Metadata = { title: "Your orders · Bestie" };

export default function OrdersPage() {
  return <OrdersScreen />;
}
