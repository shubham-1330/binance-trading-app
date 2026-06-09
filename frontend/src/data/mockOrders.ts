export type OrderStatus = "FILLED" | "OPEN" | "CANCELLED" | "REJECTED";

export type OrderHistoryItem = {
  orderId: string;
  symbol: string;
  side: "BUY" | "SELL";
  type: "MARKET" | "LIMIT";
  quantity: number;
  price: number | null;
  status: OrderStatus;
  time: string;
};

export const mockOrderHistory: OrderHistoryItem[] = [
  { orderId: "BNF-802914", symbol: "BTCUSDT", side: "BUY", type: "LIMIT", quantity: 0.12, price: 68100, status: "FILLED", time: "2026-06-09T16:42:12+05:30" },
  { orderId: "BNF-802913", symbol: "ETHUSDT", side: "SELL", type: "MARKET", quantity: 1.8, price: null, status: "FILLED", time: "2026-06-09T16:28:45+05:30" },
  { orderId: "BNF-802912", symbol: "SOLUSDT", side: "BUY", type: "LIMIT", quantity: 25, price: 162.4, status: "OPEN", time: "2026-06-09T16:10:03+05:30" },
  { orderId: "BNF-802911", symbol: "BNBUSDT", side: "SELL", type: "LIMIT", quantity: 5, price: 615, status: "CANCELLED", time: "2026-06-09T15:56:19+05:30" },
  { orderId: "BNF-802910", symbol: "BTCUSDT", side: "SELL", type: "MARKET", quantity: 0.08, price: null, status: "FILLED", time: "2026-06-09T15:34:51+05:30" },
  { orderId: "BNF-802909", symbol: "ETHUSDT", side: "BUY", type: "LIMIT", quantity: 2.25, price: 3710.5, status: "OPEN", time: "2026-06-09T15:12:27+05:30" },
  { orderId: "BNF-802908", symbol: "XRPUSDT", side: "BUY", type: "MARKET", quantity: 840, price: null, status: "REJECTED", time: "2026-06-09T14:48:06+05:30" },
  { orderId: "BNF-802907", symbol: "ADAUSDT", side: "SELL", type: "LIMIT", quantity: 1200, price: 0.72, status: "FILLED", time: "2026-06-09T14:31:42+05:30" },
  { orderId: "BNF-802906", symbol: "DOGEUSDT", side: "BUY", type: "LIMIT", quantity: 3000, price: 0.145, status: "CANCELLED", time: "2026-06-09T14:04:15+05:30" },
  { orderId: "BNF-802905", symbol: "BTCUSDT", side: "BUY", type: "MARKET", quantity: 0.05, price: null, status: "FILLED", time: "2026-06-09T13:49:58+05:30" },
  { orderId: "BNF-802904", symbol: "SOLUSDT", side: "SELL", type: "LIMIT", quantity: 18, price: 166.2, status: "OPEN", time: "2026-06-09T13:22:11+05:30" },
  { orderId: "BNF-802903", symbol: "BNBUSDT", side: "BUY", type: "MARKET", quantity: 3.5, price: null, status: "FILLED", time: "2026-06-09T12:57:34+05:30" },
];
