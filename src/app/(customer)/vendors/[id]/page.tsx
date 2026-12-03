import type { Metadata } from "next";
import { Suspense } from "react";
import { VendorScreen } from "@/components/vendor/VendorScreen";
import { VENDORS } from "@/lib/mock/data";

export const metadata: Metadata = { title: "Kitchen · Bestie" };

// Every mock kitchen is prebuilt; the page itself reads the id on the server and hands it to the client screen.
export function generateStaticParams() {
  return VENDORS.map((v) => ({ id: v.id }));
}

async function Vendor({ params }: { params: PageProps<"/vendors/[id]">["params"] }) {
  const { id } = await params;
  return <VendorScreen id={id} />;
}

export default function VendorPage(props: PageProps<"/vendors/[id]">) {
  return (
    <Suspense>
      <Vendor params={props.params} />
    </Suspense>
  );
}
