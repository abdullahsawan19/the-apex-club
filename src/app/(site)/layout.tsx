import { auth } from "@/auth";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteNavbar from "@/components/layout/SiteNavbar";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  const user = session?.user
    ? {
        name: session.user.name ?? session.user.email ?? "Driver",
        role: session.user.role ?? "Driver",
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteNavbar user={user} />
      <main className="flex-1 p-6">{children}</main>
      <SiteFooter isLoggedIn={!!user} />
    </div>
  );
}
