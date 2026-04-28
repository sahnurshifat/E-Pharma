import { useState, type ReactNode } from "react";
import { useProfile } from "@/lib/hooks";
import { setProfile } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NAME_RE = /^[A-Za-z\s.'-]+$/;
const PHONE_RE = /^01[0-9]{9}$/;

export function ProfileGate({ children }: { children: ReactNode }) {
  const profile = useProfile();
  if (profile) return <>{children}</>;
  return <ProfileForm />;
}

export function ProfileForm({ initial, onSaved }: { initial?: { name: string; phone: string; address: string }; onSaved?: () => void } = {}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const p = phone.trim();
    const a = address.trim();
    if (!NAME_RE.test(n)) return setErr("Pharmacy name: alphabets only.");
    if (!PHONE_RE.test(p)) return setErr("Phone must be BD format: 01XXXXXXXXX (11 digits).");
    if (a.length < 5) return setErr("Address must be at least 5 characters.");
    setErr(null);
    setProfile({ name: n, phone: p, address: a });
    onSaved?.();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-xl border bg-card p-6 shadow-[var(--shadow-elevated)]">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent font-bold text-xl">℞</div>
          <h2 className="text-xl font-semibold">{initial ? "Edit Profile" : "Welcome to E-Medicine"}</h2>
          <p className="text-sm text-muted-foreground mt-1">Tell us about your pharmacy to get started.</p>
        </div>
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Pharmacy Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Green Life Pharmacy" />
          </div>
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="01XXXXXXXXX" maxLength={11} />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House 12, Road 5, Dhaka" />
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            {initial ? "Save Changes" : "Continue"}
          </Button>
        </div>
      </form>
    </div>
  );
}
