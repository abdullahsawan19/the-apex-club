import { Button } from "@/components/ui/button";
import Link from "next/link";

interface BookNowButtonProps {
  carId: string;
  isLoggedIn: boolean;
  isAvailable: boolean;
}

export default function BookNowButton({
  carId,
  isLoggedIn,
  isAvailable,
}: BookNowButtonProps) {
  if (!isAvailable) {
    return (
      <Button size="lg" className="h-11 w-full text-base" disabled>
        Currently unavailable
      </Button>
    );
  }

  const bookingPath = `/cars/${carId}/book`;
  const href = isLoggedIn
    ? bookingPath
    : `/login?callbackUrl=${encodeURIComponent(bookingPath)}`;

  return (
    <div className="space-y-2">
      <Button asChild size="lg" className="h-11 w-full text-base">
        <Link href={href}>Book Now</Link>
      </Button>
      {!isLoggedIn && (
        <p className="text-center text-xs text-muted-foreground">
          You&apos;ll be asked to sign in first, then brought right back here.
        </p>
      )}
    </div>
  );
}
