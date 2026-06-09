import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, ChevronsUpDown, Send } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const symbols = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT"];
const sides = ["BUY", "SELL"] as const;
const orderTypes = ["MARKET", "LIMIT"] as const;

const orderSchema = z
  .object({
    symbol: z
      .string()
      .min(1, "Select a symbol")
      .regex(/^[A-Z0-9]{5,12}$/, "Use a valid trading pair"),
    side: z.enum(sides),
    orderType: z.enum(orderTypes),
    quantity: z
      .number({ error: "Enter a quantity" })
      .positive("Quantity must be greater than 0")
      .max(1000, "Quantity is too large"),
    price: z
      .number({ error: "Enter a price" })
      .positive("Price must be greater than 0")
      .optional(),
  })
  .superRefine((value, context) => {
    if (value.orderType === "LIMIT" && !value.price) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Limit orders require a price",
        path: ["price"],
      });
    }
  });

type OrderFormValues = z.infer<typeof orderSchema>;

const defaultValues: OrderFormValues = {
  symbol: "BTCUSDT",
  side: "BUY",
  orderType: "MARKET",
  quantity: 0.001,
};

const availableBalance = 12480.32;
const markPrices: Record<string, number> = {
  BTCUSDT: 68452.1,
  ETHUSDT: 3742.8,
  SOLUSDT: 164.22,
  BNBUSDT: 612.04,
};

const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

export function OrderPlacementPanel() {
  const [submittedOrder, setSubmittedOrder] = useState<OrderFormValues | null>(
    null,
  );
  const { toast } = useToast();

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue,
    control,
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues,
    mode: "onChange",
  });

  const selectedSide = useWatch({ control, name: "side" });
  const selectedOrderType = useWatch({ control, name: "orderType" });
  const selectedSymbol = useWatch({ control, name: "symbol" });
  const quantity = useWatch({ control, name: "quantity" });
  const price = useWatch({ control, name: "price" });

  const orderValue = useMemo(() => {
    const activePrice =
      selectedOrderType === "MARKET" ? markPrices[selectedSymbol] : price;

    if (!quantity || !activePrice) {
      return 0;
    }

    return quantity * activePrice;
  }, [price, quantity, selectedOrderType, selectedSymbol]);

  const onSubmit = async (values: OrderFormValues) => {
    try {
      const payload = {
        symbol: values.symbol,
        side: values.side,
        type: values.orderType,
        quantity: values.quantity,
        ...(values.orderType === "LIMIT" && values.price
          ? { price: values.price }
          : {}),
      };

      const response = await fetch("http://127.0.0.1:8000/api/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to place order");
      }

      setSubmittedOrder(values);

      toast({
        title: "Order placed successfully",
        description: `${values.side} ${values.quantity} ${values.symbol}`,
        variant: "success",
      });

      console.log("Order Created:", data);

      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error(error);

      toast({
        title: "Order failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "error",
      });
    }
  };

  return (
    <aside className="terminal-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent_35%,rgba(0,255,178,0.06))]" />
      <div className="pointer-events-none absolute -right-24 top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary/80">
              Order Panel
            </p>
            <h3 className="mt-1 text-lg font-semibold">Place Order</h3>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur">
            Cross 10x
          </span>
        </div>

        <form
          aria-busy={isSubmitting}
          className="mt-5 space-y-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="space-y-2">
            <label
              className="text-xs uppercase tracking-[0.22em] text-muted-foreground"
              htmlFor="order-symbol"
            >
              Symbol
            </label>
            <div className="relative">
              <select
                className="h-12 w-full appearance-none rounded-2xl border border-white/10 bg-white/[0.05] px-4 pr-10 text-sm font-semibold text-foreground outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                id="order-symbol"
                {...register("symbol")}
              >
                {symbols.map((symbol) => (
                  <option className="bg-[#07101e]" key={symbol} value={symbol}>
                    {symbol}
                  </option>
                ))}
              </select>
              <ChevronsUpDown
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={16}
              />
            </div>
            <FieldError message={errors.symbol?.message} />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Side
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
              {sides.map((side) => (
                <button
                  aria-pressed={selectedSide === side}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-[0.98]",
                    selectedSide === side
                      ? side === "BUY"
                        ? "bg-emerald-500 text-white shadow-[0_12px_32px_rgba(34,197,94,0.28)]"
                        : "bg-red-500 text-white shadow-[0_12px_32px_rgba(239,68,68,0.25)]"
                      : "bg-white/[0.04] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground",
                  )}
                  key={side}
                  onClick={() =>
                    setValue("side", side, { shouldValidate: true })
                  }
                  type="button"
                >
                  {side}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Order Type
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
              {orderTypes.map((orderType) => (
                <button
                  aria-pressed={selectedOrderType === orderType}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-[0.98]",
                    selectedOrderType === orderType
                      ? "bg-primary text-primary-foreground shadow-[0_12px_32px_rgba(0,255,178,0.22)]"
                      : "bg-white/[0.04] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground",
                  )}
                  key={orderType}
                  onClick={() => {
                    setValue("orderType", orderType, { shouldValidate: true });
                    if (orderType === "MARKET") {
                      setValue("price", undefined, { shouldValidate: true });
                    }
                  }}
                  type="button"
                >
                  {orderType}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              className="text-xs uppercase tracking-[0.22em] text-muted-foreground"
              htmlFor="order-quantity"
            >
              Quantity
            </label>
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 transition focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20">
              <div className="flex items-center gap-3">
                <input
                  aria-invalid={Boolean(errors.quantity)}
                  aria-describedby={
                    errors.quantity ? "order-quantity-error" : undefined
                  }
                  className="min-w-0 flex-1 bg-transparent text-lg font-semibold text-foreground outline-none placeholder:text-muted-foreground"
                  id="order-quantity"
                  min="0"
                  placeholder="0.000"
                  step="0.001"
                  type="number"
                  {...register("quantity", {
                    setValueAs: (value) =>
                      value === "" ? undefined : Number(value),
                  })}
                />
                <span className="text-sm font-medium text-muted-foreground">
                  {selectedSymbol.replace("USDT", "")}
                </span>
              </div>
            </div>
            <FieldError
              id="order-quantity-error"
              message={errors.quantity?.message}
            />
          </div>

          <div className="space-y-2">
            <label
              className="text-xs uppercase tracking-[0.22em] text-muted-foreground"
              htmlFor="order-price"
            >
              Price
            </label>
            <div
              className={cn(
                "rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 transition focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20",
                selectedOrderType === "MARKET" && "opacity-70",
              )}
            >
              <div className="flex items-center gap-3">
                <input
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={
                    errors.price ? "order-price-error" : undefined
                  }
                  className="min-w-0 flex-1 bg-transparent text-lg font-semibold text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
                  disabled={selectedOrderType === "MARKET"}
                  id="order-price"
                  min="0"
                  placeholder={
                    selectedOrderType === "MARKET"
                      ? `Market ${formatUsd(markPrices[selectedSymbol])}`
                      : "0.00"
                  }
                  step="0.01"
                  type="number"
                  {...register("price", {
                    setValueAs: (value) =>
                      value === "" ? undefined : Number(value),
                  })}
                />
                <span className="text-sm font-medium text-muted-foreground">
                  USDT
                </span>
              </div>
            </div>
            <FieldError
              id="order-price-error"
              message={errors.price?.message}
            />
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Available Balance</span>
              <span>{formatUsd(availableBalance)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-muted-foreground">Estimated Value</span>
              <span
                className={
                  orderValue > availableBalance
                    ? "text-red-400"
                    : "text-primary"
                }
              >
                {formatUsd(orderValue)}
              </span>
            </div>
          </div>

          <button
            className={cn(
              "group relative flex w-full items-center justify-center overflow-hidden rounded-2xl px-4 py-3.5 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
              selectedSide === "BUY"
                ? "bg-emerald-500 shadow-[0_18px_42px_rgba(34,197,94,0.28)] hover:shadow-[0_22px_52px_rgba(34,197,94,0.36)]"
                : "bg-red-500 shadow-[0_18px_42px_rgba(239,68,68,0.25)] hover:shadow-[0_22px_52px_rgba(239,68,68,0.34)]",
            )}
            disabled={isSubmitting || orderValue > availableBalance}
            type="submit"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition duration-700 group-hover:translate-x-full" />
            <span className="relative flex items-center gap-2">
              <Send size={17} />
              {isSubmitting
                ? "Placing Order..."
                : `Place ${selectedSide} ${selectedOrderType} Order`}
            </span>
          </button>

          {orderValue > availableBalance ? (
            <div
              className="flex items-start gap-2 rounded-2xl border border-red-400/20 bg-red-400/10 p-3 text-xs text-red-300"
              role="alert"
            >
              <AlertCircle className="mt-0.5 shrink-0" size={15} />
              <span>Estimated value exceeds available balance.</span>
            </div>
          ) : null}

          {submittedOrder ? (
            <div
              className="flex items-start gap-2 rounded-2xl border border-primary/20 bg-primary/10 p-3 text-xs text-primary"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 shrink-0" size={15} />
              <span>
                {submittedOrder.side} {submittedOrder.quantity}{" "}
                {submittedOrder.symbol} {submittedOrder.orderType}
                {submittedOrder.price
                  ? ` at ${formatUsd(submittedOrder.price)}`
                  : " at market"}
              </span>
            </div>
          ) : null}
        </form>
      </div>
    </aside>
  );
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p
      className="flex items-center gap-1.5 text-xs text-red-300"
      id={id}
      role="alert"
    >
      <AlertCircle size={13} />
      {message}
    </p>
  );
}
