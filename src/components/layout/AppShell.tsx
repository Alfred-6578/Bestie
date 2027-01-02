"use client";

import type { ReactNode } from "react";
import { useStoredState } from "@/lib/useStoredState";
import { Sidebar } from "./Sidebar";

/**
 * Desktop frame: sidebar plus the content column beside it. On lg screens the sidebar can be
 * collapsed to the icon strip, which is the default; opening it is kept on this device ("bestie.sidebar").
 * Below lg the sidebar is already the icon strip (md) or hidden (phones), so this does nothing there.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useStoredState("bestie.sidebar");
  // Collapsed unless the reader has opened it before (then "open" is remembered).
  const collapsed = saved !== "open";

  return (
    <>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setSaved(collapsed ? "open" : "collapsed")}
      />
      <div
        className={`flex min-h-full flex-1 flex-col transition-[padding] duration-200 ease-out md:pl-19 ${collapsed ? "lg:pl-19" : "lg:pl-60"}`}
      >
        {children}
      </div>
    </>
  );
}
