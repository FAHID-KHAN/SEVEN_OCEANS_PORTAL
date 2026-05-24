import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SupplierSidebar } from "@/components/supplier/Sidebar";

export default async function SupplierLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "SUPPLIER") {
    if (["ADMIN", "SUPER_ADMIN"].includes(session.user.role)) redirect("/admin");
    else redirect("/dashboard");
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <SupplierSidebar />
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
