import { AdminHeader } from "@/components/admin/Header";
import { ProductsManager } from "@/components/admin/ProductsManager";

export default function AdminProductsPage() {
  return (
    <>
      <AdminHeader title="Products" subtitle="Manage your product catalogue and pricing." />
      <div className="p-6">
        <ProductsManager />
      </div>
    </>
  );
}
