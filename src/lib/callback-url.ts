export function getSafeCallbackUrl(
  value: string | null | undefined,
  fallback = "/",
): string {
  if (!value) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//")) return fallback;
  if (/[\\\r\n]/.test(value)) return fallback;
  if (value.startsWith("/login") || value.startsWith("/register")) {
    return fallback;
  }

  return value;
}
