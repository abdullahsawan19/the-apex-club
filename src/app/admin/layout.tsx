import { auth } from "@/auth";
import AdminSidebar from "@/components/Admin/AdminSidebar";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if (session.user?.role !== "Admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <AdminSidebar
        userLabel={session.user?.name || session.user?.email || "Admin"}
      />

      <main className="min-w-0 flex-1 bg-background p-4 sm:p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}
