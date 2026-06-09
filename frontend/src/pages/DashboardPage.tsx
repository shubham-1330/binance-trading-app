import { OrderHistoryTable } from "@/components/orders/OrderHistoryTable";
import { OrderPlacementPanel } from "@/components/orders/OrderPlacementPanel";
import { TradingChartContainer } from "@/components/trading/TradingChartContainer";
import { useMarketStream } from "@/store/marketStream";

export function DashboardPage() {
  const marketStream = useMarketStream();
  const formatUsd = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: value > 100 ? 2 : 4,
    }).format(value);

  const watchlist = Object.values(marketStream.tickers).map((ticker) => ({
    symbol: ticker.symbol,
    price: formatUsd(ticker.price),
    change: `${ticker.changePercent >= 0 ? "+" : ""}${ticker.changePercent.toFixed(2)}%`,
    positive: ticker.changePercent >= 0,
  }));

  return (
    <section className="flex min-h-full flex-col gap-4">
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-h-0 gap-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="terminal-card terminal-glow overflow-hidden rounded-3xl">
              <div className="border-b border-white/10 px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-primary/80">
                      Trading Area
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">BTCUSDT Perpetual</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                      Mark Price $68,452.10
                    </span>
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      Funding +0.0100%
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 p-5 sm:p-6">
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="metric-card">
                    <span className="metric-label">24h Volume</span>
                    <span className="metric-value">$3.42B</span>
                    <span className="metric-positive">+12.6%</span>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">Open Interest</span>
                    <span className="metric-value">$8.91B</span>
                    <span className="metric-positive">+3.8%</span>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">24h High</span>
                    <span className="metric-value">$69,020</span>
                    <span className="metric-neutral">Resistance</span>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">24h Low</span>
                    <span className="metric-value">$66,880</span>
                    <span className="metric-danger">Support</span>
                  </div>
                </div>

                <TradingChartContainer
                  candles={marketStream.candles}
                  status={marketStream.status}
                  ticker={marketStream.tickers.BTCUSDT}
                  volume={marketStream.volume}
                />
              </div>
            </div>

            <div className="terminal-card rounded-3xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-primary/80">
                    Watchlist
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">Top Contracts</h3>
                </div>
                <button
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
                  type="button"
                >
                  {marketStream.status === "connected" ? "Live Feed" : "Cached Feed"}
                </button>
              </div>

              <div className="space-y-3">
                {watchlist.map((item) => (
                  <div
                    key={item.symbol}
                    className="group rounded-2xl border border-white/8 bg-white/[0.03] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium">{item.symbol}</p>
                        <p className="text-xs text-muted-foreground">
                          Perpetual Futures
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{item.price}</p>
                        <p
                          className={`text-xs ${
                            item.positive ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {item.change}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-primary/20 bg-primary/[0.08] p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-primary/80">
                  Risk Snapshot
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-semibold">12.4%</p>
                    <p className="text-xs text-muted-foreground">
                      Margin utilization
                    </p>
                  </div>
                  <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-1/3 rounded-full bg-primary shadow-[0_0_20px_rgba(0,255,178,0.5)]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <OrderHistoryTable />
        </div>

        <OrderPlacementPanel />
      </div>
    </section>
  );
}
