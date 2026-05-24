import { AdminHeader } from "@/components/admin/Header";
import { AdminSuppliers } from "@/components/admin/AdminSuppliers";

export default function AdminSuppliersPage() {
  return (
    <>
      <AdminHeader
        title="Suppliers"
        subtitle="Manage supplier accounts and assign materials they can bid on."
      />
      <div className="p-6">
        <AdminSuppliers />
      </div>
    </>
  );
}
