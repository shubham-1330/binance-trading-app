import { OrderPlacementPanel } from "@/components/orders/OrderPlacementPanel";
import { OrderHistoryTable } from "@/components/orders/OrderHistoryTable";

export function OrdersPage() {
  return (
    <div className="space-y-6 p-6">
      <OrderPlacementPanel />
      <OrderHistoryTable />
    </div>
  );
}