import { AdminHeader } from "@/components/admin/Header";
import { MaterialsManager } from "@/components/admin/MaterialsManager";

export default function MaterialsPage() {
  return (
    <>
      <AdminHeader
        title="Materials & Pricing"
        subtitle="Update raw material costs — prices cascade automatically to all linked products."
      />
      <div className="p-6">
        <MaterialsManager />
      </div>
    </>
  );
}
