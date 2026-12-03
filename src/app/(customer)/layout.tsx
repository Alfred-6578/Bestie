import { AreaProvider } from "@/components/area/AreaProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { BasketProvider } from "@/components/basket/BasketProvider";
import { BudgetProvider } from "@/components/budget/BudgetProvider";
import { DishDetailsProvider } from "@/components/food/DishDetails";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";

/**
 * Shell for all customer pages.
 *  - Desktop: floating sidebar on the left; the content column (top bar, page, footer)
 *    is offset to clear it: 76px rail on md, 240px panel on lg (page padding gives the gap).
 *  - Mobile: Home header + fixed bottom tabs.
 * The (customer) folder is a route group, so it does not appear in URLs.
 */
export default function CustomerLayout({ children }: LayoutProps<"/">) {
  return (
    <AreaProvider>
      <AuthProvider>
      <BasketProvider>
        <BudgetProvider>
          <DishDetailsProvider>
        <Sidebar />
        <div className="flex min-h-full flex-1 flex-col md:pl-19 lg:pl-60">
          <TopNav />
          {/* Bottom padding on mobile keeps content clear of the fixed tab bar. */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-2 md:pb-0">
            {children}
          </main>
          <SiteFooter />
        </div>
        <BottomNav />
          </DishDetailsProvider>
        </BudgetProvider>
      </BasketProvider>
      </AuthProvider>
    </AreaProvider>
  );
}
