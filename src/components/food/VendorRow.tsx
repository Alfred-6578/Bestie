import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatClock, formatDistance, formatNaira } from "@/lib/format";
import type { VendorWithDistance } from "@/lib/mock/queries";

/** Ledger list row for a vendor. Links to the vendor page. */
export function VendorRow({ vendor }: { vendor: VendorWithDistance }) {
  const where = vendor.distanceKm !== undefined ? formatDistance(vendor.distanceKm) : vendor.areaName;
  const closes = formatClock(vendor.closesAt);

  return (
    <Link
      href={`/vendors/${vendor.id}`}
      className="-mx-2 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-control px-2 py-3.5 transition focus-visible:outline-2 focus-visible:outline-primary-600"
    >
      <div className="min-w-0">
        <p className="truncate text-[15px] font-bold text-neutral-1000">
          {vendor.name}
          {vendor.verified && <span className="sr-only"> (verified)</span>}
        </p>
        <p className="mt-0.5 truncate text-[12.5px] font-medium text-neutral-800 tabular-nums">
          {where} · ★ {vendor.rating.toFixed(1)} · from {formatNaira(vendor.fromPrice)}
          {vendor.deliveryFee === undefined && " · pickup"}
        </p>
      </div>
      <p className="text-right text-[12.5px] leading-tight">
        <span className={`block font-bold ${vendor.isOpen ? "text-success-700" : "text-neutral-800"}`}>
          {vendor.isOpen ? "Open" : "Closed"}
        </span>
        {vendor.isOpen && closes && <span className="text-neutral-800">till {closes}</span>}
      </p>
      <ChevronRight aria-hidden className="size-4 text-neutral-600" />
    </Link>
  );
}
