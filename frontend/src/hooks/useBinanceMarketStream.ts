import { useEffect, useMemo, useRef, useState } from "react";
import type { CandlestickData, HistogramData, Time, UTCTimestamp } from "lightweight-charts";
import { mockCandlestickData, mockVolumeData } from "@/data/mockMarketData";

export type LiveTicker = {
  symbol: "BTCUSDT" | "ETHUSDT" | "BNBUSDT";
  shortSymbol: "BTC" | "ETH" | "BNB";
  price: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  quoteVolume: number;
};

type StreamStatus = "connected" | "syncing" | "offline";

type BinanceCombinedMessage =
  | {
      stream: string;
      data: {
        e: "24hrTicker";
        s: LiveTicker["symbol"];
        c: string;
        P: string;
        h: string;
        l: string;
        v: string;
        q: string;
      };
    }
  | {
      stream: string;
      data: {
        e: "kline";
        k: {
          t: number;
          s: "BTCUSDT";
          o: string;
          h: string;
          l: string;
          c: string;
          v: string;
        };
      };
    };

const trackedSymbols = ["BTCUSDT", "ETHUSDT", "BNBUSDT"] as const;
const tickerStreams = trackedSymbols.map((symbol) => `${symbol.toLowerCase()}@ticker`);
const chartStream = "btcusdt@kline_1m";
const streamUrl = `wss://fstream.binance.com/stream?streams=${[
  ...tickerStreams,
  chartStream,
].join("/")}`;

const fallbackTickers: Record<LiveTicker["symbol"], LiveTicker> = {
  BTCUSDT: {
    symbol: "BTCUSDT",
    shortSymbol: "BTC",
    price: 68452.1,
    changePercent: 2.41,
    high: 69020,
    low: 66880,
    volume: 49962,
    quoteVolume: 3_420_000_000,
  },
  ETHUSDT: {
    symbol: "ETHUSDT",
    shortSymbol: "ETH",
    price: 3742.8,
    changePercent: 1.18,
    high: 3810.45,
    low: 3668.2,
    volume: 315294,
    quoteVolume: 1_180_000_000,
  },
  BNBUSDT: {
    symbol: "BNBUSDT",
    shortSymbol: "BNB",
    price: 612.04,
    changePercent: -0.42,
    high: 618.88,
    low: 601.44,
    volume: 699299,
    quoteVolume: 428_000_000,
  },
};

export function useBinanceMarketStream() {
  const [status, setStatus] = useState<StreamStatus>("syncing");
  const [tickers, setTickers] = useState<Record<LiveTicker["symbol"], LiveTicker>>(fallbackTickers);
  const [candles, setCandles] = useState<CandlestickData<Time>[]>(mockCandlestickData);
  const [volume, setVolume] = useState<HistogramData<Time>[]>(mockVolumeData);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const closedByEffectRef = useRef(false);

  useEffect(() => {
    let socket: WebSocket | null = null;

    const connect = () => {
      closedByEffectRef.current = false;
      setStatus("syncing");
      socket = new WebSocket(streamUrl);

      socket.onopen = () => {
        reconnectAttemptsRef.current = 0;
        setStatus("connected");
      };

      socket.onmessage = (event) => {
        const message = parseMessage(event.data);

        if (!message) {
          return;
        }

        if (message.data.e === "24hrTicker") {
          const ticker = mapTicker(message.data);
          setTickers((current) => ({
            ...current,
            [ticker.symbol]: ticker,
          }));
          return;
        }

        if (message.data.e === "kline") {
          const candle = mapKlineToCandle(message.data.k);
          const volumeBar = mapKlineToVolume(message.data.k);

          setCandles((current) => upsertLastBar(current, candle));
          setVolume((current) => upsertLastBar(current, volumeBar));
        }
      };

      socket.onerror = () => {
        setStatus("offline");
      };

      socket.onclose = () => {
        if (closedByEffectRef.current) {
          return;
        }

        setStatus("offline");
        reconnectAttemptsRef.current += 1;
        const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 15000);
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      closedByEffectRef.current = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      socket?.close();
    };
  }, []);

  return useMemo(
    () => ({
      candles,
      status,
      tickers,
      volume,
    }),
    [candles, status, tickers, volume],
  );
}

function parseMessage(value: string): BinanceCombinedMessage | null {
  try {
    return JSON.parse(value) as BinanceCombinedMessage;
  } catch {
    return null;
  }
}

function mapTicker(data: Extract<BinanceCombinedMessage, { data: { e: "24hrTicker" } }>["data"]): LiveTicker {
  return {
    symbol: data.s,
    shortSymbol: data.s.replace("USDT", "") as LiveTicker["shortSymbol"],
    price: Number(data.c),
    changePercent: Number(data.P),
    high: Number(data.h),
    low: Number(data.l),
    volume: Number(data.v),
    quoteVolume: Number(data.q),
  };
}

function mapKlineToCandle(
  kline: Extract<BinanceCombinedMessage, { data: { e: "kline" } }>["data"]["k"],
): CandlestickData<Time> {
  return {
    time: Math.floor(kline.t / 1000) as UTCTimestamp,
    open: Number(kline.o),
    high: Number(kline.h),
    low: Number(kline.l),
    close: Number(kline.c),
  };
}

function mapKlineToVolume(
  kline: Extract<BinanceCombinedMessage, { data: { e: "kline" } }>["data"]["k"],
): HistogramData<Time> {
  const close = Number(kline.c);
  const open = Number(kline.o);

  return {
    time: Math.floor(kline.t / 1000) as UTCTimestamp,
    value: Number(kline.v),
    color: close >= open ? "rgba(0, 255, 178, 0.28)" : "rgba(248, 81, 73, 0.3)",
  };
}

function upsertLastBar<T extends { time: Time }>(items: T[], nextItem: T): T[] {
  const nextItems = [...items];
  const lastItem = nextItems[nextItems.length - 1];

  if (lastItem?.time === nextItem.time) {
    nextItems[nextItems.length - 1] = nextItem;
    return nextItems;
  }

  return [...nextItems.slice(-119), nextItem];
}
