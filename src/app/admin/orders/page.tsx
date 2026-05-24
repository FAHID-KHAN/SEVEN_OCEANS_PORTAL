import { AdminHeader } from "@/components/admin/Header";
import { OrdersManager } from "@/components/admin/OrdersManager";

export default function AdminOrdersPage() {
  return (
    <>
      <AdminHeader title="Orders" subtitle="Manage and update customer orders." />
      <div className="p-6">
        <OrdersManager />
      </div>
    </>
  );
}
