"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";

interface GoogleButtonProps {
  callbackUrl?: string;
}

export default function GoogleButton({ callbackUrl = "/" }: GoogleButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={() => signIn("google", { callbackUrl })}
    >
      Google
    </Button>
  );
}
