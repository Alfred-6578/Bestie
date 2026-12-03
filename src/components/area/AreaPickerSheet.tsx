"use client";

import { Check } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { getAreas } from "@/lib/mock/queries";

type Props = {
  open: boolean;
  selectedId?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

/** Choose an Enugu area (Ledger list style). GPS option is shown but not wired yet. */
export function AreaPickerSheet({ open, selectedId, onSelect, onClose }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Choose your area">
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        <li className="flex min-h-12 items-center justify-between text-[15px] text-neutral-800">
          Use my current location
          <span className="text-xs font-semibold">Coming soon</span>
        </li>
        {getAreas().map((area) => {
          const selected = area.id === selectedId;
          return (
            <li key={area.id}>
              <button
                type="button"
                onClick={() => onSelect(area.id)}
                aria-pressed={selected}
                className={`flex min-h-12 w-full items-center justify-between text-left text-[15px] transition focus-visible:outline-2 focus-visible:outline-primary-600 ${
                  selected ? "font-extrabold text-neutral-1000" : "font-medium text-neutral-1000 hover:text-primary-700"
                }`}
              >
                {area.name}
                {selected && <Check aria-hidden className="size-5 text-primary-600" />}
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
