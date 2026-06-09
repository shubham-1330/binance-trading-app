import { createContext, useContext, type PropsWithChildren } from "react";
import {
  useBinanceMarketStream,
  type LiveTicker,
} from "@/hooks/useBinanceMarketStream";
import type { CandlestickData, HistogramData, Time } from "lightweight-charts";

type MarketStreamContextValue = {
  candles: CandlestickData<Time>[];
  status: "connected" | "syncing" | "offline";
  tickers: Record<LiveTicker["symbol"], LiveTicker>;
  volume: HistogramData<Time>[];
};

const MarketStreamContext = createContext<MarketStreamContextValue | null>(null);

export function MarketStreamProvider({ children }: PropsWithChildren) {
  const marketStream = useBinanceMarketStream();

  return (
    <MarketStreamContext.Provider value={marketStream}>
      {children}
    </MarketStreamContext.Provider>
  );
}

export function useMarketStream() {
  const context = useContext(MarketStreamContext);

  if (!context) {
    throw new Error("useMarketStream must be used inside MarketStreamProvider");
  }

  return context;
}
