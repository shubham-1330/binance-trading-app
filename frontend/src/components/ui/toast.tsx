import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastItem = ToastInput & {
  id: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  toast: (toast: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const variants = {
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-100",
  error: "border-red-400/20 bg-red-400/10 text-red-100",
  info: "border-primary/20 bg-primary/10 text-foreground",
};

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (nextToast: ToastInput) => {
      const id = crypto.randomUUID();
      const item: ToastItem = {
        id,
        variant: nextToast.variant ?? "info",
        ...nextToast,
      };

      setToasts((current) => [item, ...current].slice(0, 4));
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="fixed right-4 top-4 z-50 grid w-[calc(100vw-2rem)] max-w-sm gap-3"
      >
        {toasts.map((item) => {
          const Icon = icons[item.variant];

          return (
            <div
              className={cn(
                "terminal-card flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl",
                variants[item.variant],
              )}
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
            >
              <Icon className="mt-0.5 shrink-0" size={18} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.title}</p>
                {item.description ? (
                  <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              <button
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
                onClick={() => dismiss(item.id)}
                type="button"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
