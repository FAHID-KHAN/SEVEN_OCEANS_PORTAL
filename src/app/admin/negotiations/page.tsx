import { AdminHeader } from "@/components/admin/Header";
import { AdminNegotiations } from "@/components/admin/AdminNegotiations";

export default function AdminNegotiationsPage() {
  return (
    <>
      <AdminHeader
        title="Negotiations"
        subtitle="Review and respond to customer price negotiation requests."
      />
      <div className="p-6">
        <AdminNegotiations />
      </div>
    </>
  );
}
