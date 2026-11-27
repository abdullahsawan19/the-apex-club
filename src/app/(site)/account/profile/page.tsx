import { auth } from "@/auth";
import ProfileForm from "@/components/account/ProfileForm";
import { connectToDB } from "@/lib/db";
import {
  EXPERIENCE_TIERS,
  type ExperienceTier,
} from "@/lib/validations/profile";
import User from "@/models/User";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};

interface ProfileDoc {
  name?: string;
  email?: string;
  experienceTier?: string;
  createdAt?: Date;
}

const memberSinceFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default async function AccountProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/account/profile")}`);
  }

  await connectToDB();

  const profile = await User.findById(session.user.id)
    .select("name email experienceTier createdAt")
    .lean<ProfileDoc | null>();

  const name = profile?.name ?? session.user.name ?? "Driver";
  const email = profile?.email ?? session.user.email ?? "";
  const tier: ExperienceTier = EXPERIENCE_TIERS.includes(
    profile?.experienceTier as ExperienceTier,
  )
    ? (profile?.experienceTier as ExperienceTier)
    : "Novice";

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
        <div
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-extrabold text-primary-foreground"
        >
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{name}</p>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
          {profile?.createdAt && (
            <p className="text-xs text-muted-foreground">
              Member since {memberSinceFormatter.format(profile.createdAt)}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <ProfileForm initialTier={tier} />
      </div>
    </div>
  );
}
