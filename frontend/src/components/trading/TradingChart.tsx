import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  createChart,
  type CandlestickData,
  type HistogramData,
  type IChartApi,
  type ISeriesApi,
  type Time,
} from "lightweight-charts";

type TradingChartProps = {
  candles: CandlestickData<Time>[];
  volume: HistogramData<Time>[];
};

export function TradingChart({ candles, volume }: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const initialCandlesRef = useRef(candles);
  const initialVolumeRef = useRef(volume);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight,
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#070d19" },
        textColor: "#8ea0b8",
        fontFamily: "Inter, Arial, Helvetica, sans-serif",
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.08)" },
        horzLines: { color: "rgba(148, 163, 184, 0.08)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(0, 255, 178, 0.45)",
          labelBackgroundColor: "#00ffb2",
        },
        horzLine: {
          color: "rgba(0, 255, 178, 0.45)",
          labelBackgroundColor: "#00ffb2",
        },
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.14)",
        scaleMargins: {
          top: 0.08,
          bottom: 0.24,
        },
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.14)",
        timeVisible: true,
        secondsVisible: false,
      },
      localization: {
        priceFormatter: (price: number) =>
          new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 2,
          }).format(price),
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#00ffb2",
      downColor: "#f85149",
      borderUpColor: "#00ffb2",
      borderDownColor: "#f85149",
      wickUpColor: "#46ffd0",
      wickDownColor: "#ff756f",
      priceLineColor: "#00ffb2",
      priceLineWidth: 2,
      lastValueVisible: true,
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: {
        type: "volume",
      },
      priceScaleId: "",
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.78,
        bottom: 0,
      },
    });

    candleSeries.setData(initialCandlesRef.current);
    volumeSeries.setData(initialVolumeRef.current);
    chart.timeScale().fitContent();

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry) {
        return;
      }

      chart.applyOptions({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current || !volumeSeriesRef.current) {
      return;
    }

    candleSeriesRef.current.setData(candles);
    volumeSeriesRef.current.setData(volume);
  }, [candles, volume]);

  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#070d19] sm:h-[420px] xl:h-[500px]">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      <div className="h-full w-full" ref={containerRef} />
    </div>
  );
}
