"use client";

import { Button } from "@/components/ui/button";
import {
  EXPERIENCE_TIERS,
  EXPERIENCE_TIER_DESCRIPTIONS,
  type ExperienceTier,
} from "@/lib/validations/profile";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface ProfileFormProps {
  initialTier: ExperienceTier;
}

export default function ProfileForm({ initialTier }: ProfileFormProps) {
  const router = useRouter();
  const [savedTier, setSavedTier] = useState(initialTier);
  const [tier, setTier] = useState(initialTier);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experienceTier: tier }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Failed to save your changes.");
        return;
      }

      setSavedTier(tier);
      toast.success("Your experience level was saved.");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold">Driving experience</legend>

        <div className="grid gap-3 sm:grid-cols-3">
          {EXPERIENCE_TIERS.map((value) => {
            const active = tier === value;

            return (
              <label
                key={value}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  active
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-border bg-background hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="experienceTier"
                  value={value}
                  checked={active}
                  onChange={() => setTier(value)}
                  className="sr-only"
                />
                <span className="block text-sm font-bold">{value}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {EXPERIENCE_TIER_DESCRIPTIONS[value]}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <Button
        type="button"
        onClick={handleSave}
        disabled={isSaving || tier === savedTier}
      >
        {isSaving && <Loader2 className="size-4 animate-spin" />}
        Save changes
      </Button>
    </div>
  );
}
