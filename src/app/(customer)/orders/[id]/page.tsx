import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/components/orders/OrderDetail";

export const metadata: Metadata = { title: "Track your order · Bestie" };

// Orders are saved in the browser (mock), so the id is looked up on the client. One example id is
// prebuilt so the page shell can be prerendered; other ids render on demand.
export function generateStaticParams() {
  return [{ id: "example" }];
}

async function Order({ params }: { params: PageProps<"/orders/[id]">["params"] }) {
  const { id } = await params;
  return <OrderDetail id={id} />;
}

export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return (
    <Suspense>
      <Order params={props.params} />
    </Suspense>
  );
}
