import { AdminHeader } from "@/components/admin/Header";
import { CustomersTable } from "@/components/admin/CustomersTable";

export default function CustomersPage() {
  return (
    <>
      <AdminHeader title="Customers" subtitle="Manage registered buyer accounts." />
      <div className="p-6">
        <CustomersTable />
      </div>
    </>
  );
}
