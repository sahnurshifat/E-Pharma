import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ProfileForm } from "@/components/ProfileGate";
import { AdminLock } from "@/components/AdminLock";
import { useProfile } from "@/lib/hooks";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — E-Medicine" }, { name: "description", content: "Manage your pharmacy profile." }] }),
  component: () => (
    <AdminLock>
      <ProfilePage />
    </AdminLock>
  ),
});

function ProfilePage() {
  const profile = useProfile();
  const [editing, setEditing] = useState(false);

  if (!profile || editing) {
    return (
      <ProfileForm
        initial={profile ?? undefined}
        onSaved={() => setEditing(false)}
      />
    );
  }

  return (
    <AppShell title="Profile">
      <div className="rounded-xl border bg-card p-6 shadow-[var(--shadow-card)]">
        <Field label="Pharmacy Name" value={profile.name} />
        <Field label="Phone" value={profile.phone} />
        <Field label="Address" value={profile.address} />
        <Button onClick={() => setEditing(true)} className="mt-4 w-full bg-accent text-accent-foreground hover:bg-accent/90">
          Edit Profile
        </Button>
      </div>
      <div className="mt-4 text-center">
        <Link to="/manager-access" className="text-xs text-muted-foreground hover:text-foreground">
          Manager Access →
        </Link>
      </div>
    </AppShell>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-2 border-b last:border-0">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="font-medium mt-0.5">{value}</div>
    </div>
  );
}
