"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * The customer's budget for today (whole naira, or null when none is set). Shared so Home,
 * the dish details sheet and later the basket/chat all read the same number. In memory only
 * for now (resets on reload).
 */
type BudgetContextValue = { budget: number | null; setBudget: (b: number | null) => void };

const BudgetContext = createContext<BudgetContextValue>({ budget: null, setBudget: () => {} });

export function BudgetProvider({ children }: { children: ReactNode }) {
  const [budget, setBudget] = useState<number | null>(null);
  const value = useMemo(() => ({ budget, setBudget }), [budget]);
  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export const useBudget = () => useContext(BudgetContext);
