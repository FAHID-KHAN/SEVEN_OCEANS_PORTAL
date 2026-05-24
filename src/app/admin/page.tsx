import { AdminHeader } from "@/components/admin/Header";
import { AdminDashboard } from "@/components/admin/Dashboard";

export default function AdminPage() {
  return (
    <>
      <AdminHeader title="Dashboard" subtitle="Welcome back! Here's what's happening." />
      <div className="p-6">
        <AdminDashboard />
      </div>
    </>
  );
}
