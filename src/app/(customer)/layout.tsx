import { AreaProvider } from "@/components/area/AreaProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { BasketProvider } from "@/components/basket/BasketProvider";
import { BudgetProvider } from "@/components/budget/BudgetProvider";
import { DishDetailsProvider } from "@/components/food/DishDetails";
import { ListingDetailsProvider } from "@/components/food/ListingDetails";
import { BottomNav } from "@/components/layout/BottomNav";
import { AppShell } from "@/components/layout/AppShell";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";

/**
 * Shell for all customer pages.
 *  - Desktop: sidebar on the left (AppShell); the content column (top bar, page, footer)
 *    is offset to clear it: 76px rail on md, 240px panel on lg, or the 76px rail on lg when collapsed.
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
              <ListingDetailsProvider>
                <AppShell>
                  <TopNav />
                  {/* Bottom padding on mobile keeps content clear of the fixed tab bar. */}
                  <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-2 md:pb-0">
                    {children}
                  </main>
                  <SiteFooter />
                </AppShell>
                <BottomNav />
              </ListingDetailsProvider>
            </DishDetailsProvider>
          </BudgetProvider>
        </BasketProvider>
      </AuthProvider>
    </AreaProvider>
  );
}
