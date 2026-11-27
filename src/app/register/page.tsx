import RegisterForm from "@/app/register/RegisterForm";
import { getSafeCallbackUrl } from "@/lib/callback-url";
import type { Metadata } from "next";
import Link from "next/link";
import GoogleButton from "../login/GoogleButton";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a new account and join The Apex Club to book your track sessions.",
};

interface RegisterPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { callbackUrl } = await searchParams;

  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);
  const hasCallback = safeCallbackUrl !== "/";

  const loginHref = hasCallback
    ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 shadow-lg">
        <h1 className="text-center text-3xl font-bold">Join The Apex Club</h1>

        <RegisterForm callbackUrl={hasCallback ? safeCallbackUrl : null} />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <GoogleButton callbackUrl={safeCallbackUrl} />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
