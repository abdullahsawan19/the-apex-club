import LoginForm from "@/app/login/LoginForm";
import { getSafeCallbackUrl } from "@/lib/callback-url";
import type { Metadata } from "next";
import Link from "next/link";
import GoogleButton from "./GoogleButton";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Sign in to your account to manage your bookings and access The Apex Club services.",
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email is already registered with a password. Please sign in with your email and password instead.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl, error } = await searchParams;

  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);
  const hasCallback = safeCallbackUrl !== "/";

  const registerHref = hasCallback
    ? `/register?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/register";

  const errorMessage = error ? ERROR_MESSAGES[error] : undefined;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 shadow-lg">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          {hasCallback && (
            <p className="text-sm text-muted-foreground">
              Sign in to continue.
            </p>
          )}
        </div>

        {errorMessage && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
            {errorMessage}
          </p>
        )}

        <LoginForm callbackUrl={hasCallback ? safeCallbackUrl : null} />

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
          Don&apos;t have an account?{" "}
          <Link
            href={registerHref}
            className="font-medium text-primary hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
