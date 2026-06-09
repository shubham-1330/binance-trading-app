import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, ChevronLeft, ChevronRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type OrderStatus = "FILLED" | "OPEN" | "CANCELLED" | "REJECTED";

type OrderHistoryItem = {
  orderId: string;
  symbol: string;
  side: string;
  type: string;
  quantity: number;
  price: number | null;
  status: OrderStatus;
  time: string;
};

type SortKey =
  | "orderId"
  | "symbol"
  | "side"
  | "type"
  | "quantity"
  | "price"
  | "status"
  | "time";

type SortDirection = "asc" | "desc";

const pageSize = 5;

const statusStyles: Record<OrderStatus, string> = {
  FILLED: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  OPEN: "border-primary/20 bg-primary/10 text-primary",
  CANCELLED: "border-yellow-400/20 bg-yellow-400/10 text-yellow-300",
  REJECTED: "border-red-400/20 bg-red-400/10 text-red-300",
};

const columns: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "orderId", label: "Order ID" },
  { key: "symbol", label: "Symbol" },
  { key: "side", label: "Side" },
  { key: "type", label: "Type" },
  { key: "quantity", label: "Quantity", align: "right" },
  { key: "price", label: "Price", align: "right" },
  { key: "status", label: "Status" },
  { key: "time", label: "Time" },
];

const formatPrice = (price: number | null) =>
  price === null
    ? "MARKET"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(price);

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value + "Z"));

export function OrderHistoryTable() {
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/v1/orders"
        );

        const data = await response.json();

        const mappedOrders: OrderHistoryItem[] = (data.orders || []).map(
          (order: any) => ({
            orderId: order.order_id,
            symbol: order.symbol,
            side: order.side,
            type: order.type,
            quantity: order.quantity,
            price: order.price,
            status: order.status,
            time: order.created_at,
          })
        );

        setOrders(mappedOrders);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders
      .filter((order) => {
        if (!normalizedSearch) return true;

        return [
          order.orderId,
          order.symbol,
          order.side,
          order.type,
          order.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      })
      .sort((first, second) => {
        const firstValue = first[sortKey];
        const secondValue = second[sortKey];
        const direction = sortDirection === "asc" ? 1 : -1;

        if (sortKey === "time") {
          return (
            (new Date(first.time).getTime() -
              new Date(second.time).getTime()) *
            direction
          );
        }

        if (
          typeof firstValue === "number" ||
          typeof secondValue === "number"
        ) {
          return (
            (Number(firstValue ?? 0) -
              Number(secondValue ?? 0)) *
            direction
          );
        }

        return (
          String(firstValue ?? "").localeCompare(
            String(secondValue ?? "")
          ) * direction
        );
      });
  }, [orders, search, sortDirection, sortKey]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / pageSize)
  );

  const visibleOrders = filteredOrders.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  if (loading) {
    return (
      <div className="terminal-card rounded-3xl p-6">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="terminal-card rounded-3xl p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Order History
        </h3>

        <div className="relative w-72">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2"
            size={16}
          />

          <Input
            className="pl-9"
            placeholder="Search orders"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key}>
                <button
                  type="button"
                  onClick={() => {
                    if (sortKey === column.key) {
                      setSortDirection((prev) =>
                        prev === "asc"
                          ? "desc"
                          : "asc"
                      );
                    } else {
                      setSortKey(column.key);
                      setSortDirection("asc");
                    }
                  }}
                >
                  {column.label}
                  <ArrowDownUp size={13} />
                </button>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {visibleOrders.map((order) => (
            <TableRow key={order.orderId}>
              <TableCell>{order.orderId}</TableCell>
              <TableCell>{order.symbol}</TableCell>
              <TableCell>{order.side}</TableCell>
              <TableCell>{order.type}</TableCell>
              <TableCell>{order.quantity}</TableCell>
              <TableCell>
                {formatPrice(order.price)}
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-xs",
                    statusStyles[order.status]
                  )}
                >
                  {order.status}
                </span>
              </TableCell>
              <TableCell>
                {formatTime(order.time)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="mt-4 flex items-center gap-2">
        <Button
          onClick={() =>
            setPage((p) => Math.max(1, p - 1))
          }
        >
          <ChevronLeft size={16} />
        </Button>

        <span>
          Page {page} / {totalPages}
        </span>

        <Button
          onClick={() =>
            setPage((p) =>
              Math.min(totalPages, p + 1)
            )
          }
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}