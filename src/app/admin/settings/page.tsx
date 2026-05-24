import { AdminHeader } from "@/components/admin/Header";

export default function SettingsPage() {
  return (
    <>
      <AdminHeader title="Settings" subtitle="Configure portal preferences." />
      <div className="p-6">
        <div className="max-w-2xl space-y-4">
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold mb-4">Portal Settings</h2>
            <p className="text-sm text-gray-500">
              Settings management UI — connect to <code>/api/settings</code> to update key-value pairs in the
              <code> Setting</code> table. Extensible for currency, negotiation expiry, shipping rules, etc.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
