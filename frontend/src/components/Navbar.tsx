import type { ComponentType } from "react";
import { Activity, Bitcoin, Coins, Wifi } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LiveTicker } from "@/hooks/useBinanceMarketStream";
import { cn } from "@/lib/utils";

type NavbarProps = {
  className?: string;
  status?: "connected" | "syncing" | "offline";
  tickers: Record<LiveTicker["symbol"], LiveTicker>;
};

type TickerCardProps = {
  symbol: string;
  price: string;
  change: string;
  icon: ComponentType<{ className?: string }>;
  positive?: boolean;
};

type StatusIndicatorProps = {
  label: string;
  status: "connected" | "syncing" | "offline";
};

const marketIcons = [
  {
    symbol: "BTCUSDT",
    icon: Bitcoin,
  },
  {
    symbol: "ETHUSDT",
    icon: Activity,
  },
  {
    symbol: "BNBUSDT",
    icon: Coins,
  },
] as const;

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value > 100 ? 2 : 4,
  }).format(value);

function TickerCard({
  symbol,
  price,
  change,
  icon: Icon,
  positive = true,
}: TickerCardProps) {
  return (
    <div className="group flex min-w-[132px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 transition duration-300 hover:border-primary/20 hover:bg-white/[0.07]">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-background/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        <Icon className="h-5 w-5 text-primary transition duration-300 group-hover:scale-110 group-hover:rotate-3" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
          {symbol}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{price}</span>
          <span
            className={cn(
              "text-xs",
              positive ? "text-emerald-400" : "text-red-400",
            )}
          >
            {change}
          </span>
        </div>
      </div>
    </div>
  );
}

function StatusIndicator({ label, status }: StatusIndicatorProps) {
  const statusClasses = {
    connected: "bg-emerald-400 shadow-[0_0_18px_rgba(34,197,94,0.9)]",
    syncing: "bg-primary shadow-[0_0_18px_rgba(0,255,178,0.9)]",
    offline: "bg-red-400 shadow-[0_0_18px_rgba(239,68,68,0.9)]",
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
      <span
        className={cn(
          "status-pulse h-2.5 w-2.5 rounded-full",
          statusClasses[status],
        )}
      />
      <span className="text-xs font-medium text-foreground">{label}</span>
    </div>
  );
}

export function Navbar({ className, status = "syncing", tickers }: NavbarProps) {
  const statusLabel = {
    connected: "Live",
    syncing: "Syncing",
    offline: "Offline",
  }[status];

  return (
    <div
      className={cn(
        "terminal-card flex min-w-0 flex-1 items-center justify-between gap-3 rounded-[28px] px-3 py-3 sm:px-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/[0.12] shadow-[0_12px_36px_rgba(0,255,178,0.12)]">
          <Bitcoin className="h-6 w-6 text-primary" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs uppercase tracking-[0.34em] text-primary/80">
            Premium Terminal
          </p>
          <h1 className="truncate text-sm font-semibold sm:text-base lg:text-lg">
            Binance Futures Testnet
          </h1>
        </div>
      </div>

      <div className="hidden min-w-0 flex-1 items-center justify-center gap-3 lg:flex">
        {marketIcons.map((market) => (
          <TickerCard
            change={`${tickers[market.symbol].changePercent >= 0 ? "+" : ""}${tickers[
              market.symbol
            ].changePercent.toFixed(2)}%`}
            icon={market.icon}
            key={market.symbol}
            positive={tickers[market.symbol].changePercent >= 0}
            price={formatUsd(tickers[market.symbol].price)}
            symbol={tickers[market.symbol].shortSymbol}
          />
        ))}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Badge className="hidden rounded-full border border-primary/20 bg-primary/[0.12] px-4 py-2 text-primary md:inline-flex">
          Testnet
        </Badge>

        <div className="hidden md:block">
          <StatusIndicator label={statusLabel} status={status} />
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 lg:hidden">
          <Wifi className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium text-foreground">{statusLabel}</span>
        </div>
      </div>
    </div>
  );
}
