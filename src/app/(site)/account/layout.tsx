import AccountNav from "@/components/account/AccountNav";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 py-8">
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight">My Account</h1>
        <AccountNav />
      </div>

      {children}
    </div>
  );
}
