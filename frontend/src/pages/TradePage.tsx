import { OrderHistoryTable } from "@/components/orders/OrderHistoryTable";
import { OrderPlacementPanel } from "@/components/orders/OrderPlacementPanel";
import { TradingChartContainer } from "@/components/trading/TradingChartContainer";
import { useMarketStream } from "@/store/marketStream";

export function TradePage() {
  const marketStream = useMarketStream();
  console.log("Market Status:", marketStream.status);

  const ticker = marketStream.tickers?.BTCUSDT;

  if (!ticker) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-white/10 bg-[#070d19] p-6">
          Loading market data...
        </div>
      </div>
    );
  }

  return (
    <section className="flex min-h-full flex-col gap-4">
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-h-0 gap-4">
          {/* Trading Chart */}
          <TradingChartContainer
            candles={marketStream.candles}
            status={marketStream.status}
            ticker={ticker}
            volume={marketStream.volume}
          />

          {/* Order History */}
          <OrderHistoryTable />
        </div>

        {/* Order Placement */}
        <OrderPlacementPanel />
      </div>
    </section>
  );
}
