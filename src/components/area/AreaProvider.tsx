"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { getArea } from "@/lib/mock/queries";
import type { Area } from "@/lib/types";
import { useStoredState } from "@/lib/useStoredState";
import { AreaPickerSheet } from "./AreaPickerSheet";

type AreaContextValue = {
  /** Chosen area, or undefined if the customer hasn't picked one (lists are Enugu-wide). */
  area: Area | undefined;
  setAreaId: (id: string) => void;
  openPicker: () => void;
};

const AreaContext = createContext<AreaContextValue | null>(null);

/** Holds the customer's area for the whole customer app and renders the shared picker sheet. */
export function AreaProvider({ children }: { children: ReactNode }) {
  const [areaId, setStoredAreaId] = useStoredState("bestie.areaId");
  const [pickerOpen, setPickerOpen] = useState(false);
  const area = getArea(areaId);

  const value: AreaContextValue = {
    area,
    setAreaId: (id) => setStoredAreaId(id),
    openPicker: () => setPickerOpen(true),
  };

  return (
    <AreaContext.Provider value={value}>
      {children}
      <AreaPickerSheet
        open={pickerOpen}
        selectedId={area?.id}
        onSelect={(id) => {
          setStoredAreaId(id);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </AreaContext.Provider>
  );
}

export function useArea(): AreaContextValue {
  const ctx = useContext(AreaContext);
  if (!ctx) throw new Error("useArea must be used inside <AreaProvider>");
  return ctx;
}
