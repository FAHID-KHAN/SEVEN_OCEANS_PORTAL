import { AdminHeader } from "@/components/admin/Header";
import { AdminSupplierBids } from "@/components/admin/AdminSupplierBids";

export default function AdminSupplierBidsPage() {
  return (
    <>
      <AdminHeader
        title="Supplier Bids"
        subtitle="Review and approve/reject supplier price bids. Approving a bid updates the material cost and recalculates all linked product prices."
      />
      <div className="p-6">
        <AdminSupplierBids />
      </div>
    </>
  );
}
