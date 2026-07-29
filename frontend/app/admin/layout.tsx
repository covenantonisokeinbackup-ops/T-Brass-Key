import AdminNav from "@/components/admin/AdminNav";

export const metadata = {
  title: "Admin | T Brass Key",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-ivory">
      <AdminNav />
      {children}
    </div>
  );
}
