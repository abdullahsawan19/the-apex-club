"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export default function AppToaster() {
  const { resolvedTheme } = useTheme();
  const theme =
    resolvedTheme === "dark" || resolvedTheme === "light"
      ? resolvedTheme
      : "system";

  return (
    <Toaster
      theme={theme}
      position="top-center"
      richColors
      closeButton
      offset={16}
    />
  );
}
