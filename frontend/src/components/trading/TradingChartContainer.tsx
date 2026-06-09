import { Activity, BarChart3, Maximize2 } from "lucide-react";
import { TradingChart } from "@/components/trading/TradingChart";
import { Skeleton } from "@/components/ui/skeleton";
import type { LiveTicker } from "@/hooks/useBinanceMarketStream";
import type { CandlestickData, HistogramData, Time } from "lightweight-charts";

const intervals = ["1m", "5m", "15m", "1h", "4h", "1D"];

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
    notation: "compact",
  }).format(value);

type TradingChartContainerProps = {
  candles: CandlestickData<Time>[];
  status: "connected" | "syncing" | "offline";
  ticker: LiveTicker;
  volume: HistogramData<Time>[];
};

export function TradingChartContainer({
  candles,
  status,
  ticker,
  volume,
}: TradingChartContainerProps) {
  const isSyncing = status === "syncing";
  const isOffline = status === "offline";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070d19]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.025] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <BarChart3 size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold leading-tight text-foreground">
                {ticker.symbol}
              </h3>
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium uppercase text-muted-foreground">
                Bitcoin Perpetual
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>Mark {formatUsd(ticker.price)}</span>
              <span className={ticker.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}>
                {ticker.changePercent >= 0 ? "+" : ""}
                {ticker.changePercent.toFixed(2)}%
              </span>
              <span>24h High {formatUsd(ticker.high)}</span>
              <span>24h Low {formatUsd(ticker.low)}</span>
              <span>Vol {formatCompact(ticker.quoteVolume)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            aria-label="Chart interval"
            className="hidden items-center rounded-xl border border-white/10 bg-black/20 p-1 sm:flex"
            role="group"
          >
            {intervals.map((interval) => (
              <button
                aria-pressed={interval === "1m"}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  interval === "1m"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
                }`}
                key={interval}
              >
                {interval}
              </button>
            ))}
          </div>
          <button
            aria-label="Indicators"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted-foreground transition hover:bg-white/[0.08] hover:text-foreground"
            title="Indicators"
          >
            <Activity size={17} />
          </button>
          <button
            aria-label="Fullscreen"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-muted-foreground transition hover:bg-white/[0.08] hover:text-foreground"
            title="Fullscreen"
          >
            <Maximize2 size={17} />
          </button>
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="relative">
          <TradingChart candles={candles} volume={volume} />
          {isSyncing ? (
            <div className="absolute inset-0 grid place-items-center rounded-2xl bg-[#070d19]/72 backdrop-blur-sm">
              <div className="w-full max-w-sm space-y-3 p-6" role="status">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-4 w-56" />
                <span className="sr-only">Loading live market chart</span>
              </div>
            </div>
          ) : null}
          {isOffline ? (
            <div
              className="absolute left-4 top-4 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-100 backdrop-blur"
              role="alert"
            >
              Live stream offline. Showing latest cached chart data.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
