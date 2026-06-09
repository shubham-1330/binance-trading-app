import { type PropsWithChildren, useState } from "react";
import { Menu } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { ToastProvider } from "@/components/ui/toast";
import { MarketStreamProvider, useMarketStream } from "@/store/marketStream";

export function AppLayout({ children }: PropsWithChildren) {
  return (
    <ToastProvider>
      <MarketStreamProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </MarketStreamProvider>
    </ToastProvider>
  );
}

function AppLayoutContent({ children }: PropsWithChildren) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const marketStream = useMarketStream();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-[-20%] h-[420px] bg-[radial-gradient(circle_at_top,rgba(0,255,178,0.22),transparent_42%)]" />
        <div className="absolute left-[-10%] top-[20%] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-[-5%] right-[-5%] h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
      </div>

      <div className="relative flex min-h-screen">
        <Sidebar className="hidden xl:flex xl:w-72 xl:flex-col" />

        {sidebarOpen ? (
          <div className="fixed inset-0 z-40 xl:hidden">
            <button
              aria-label="Close sidebar"
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <Sidebar className="drawer-enter absolute inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-white/10 bg-card/95 shadow-2xl shadow-black/40" />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-background/65 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Button
                aria-label="Open sidebar"
                className="h-10 w-10 rounded-2xl border border-white/10 bg-white/5 p-0 text-foreground hover:bg-white/10 xl:hidden"
                onClick={() => setSidebarOpen(true)}
                variant="ghost"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <Navbar
                className="min-w-0 flex-1"
                status={marketStream.status}
                tickers={marketStream.tickers}
              />
            </div>
          </header>

          <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
