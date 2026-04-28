import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useAdmin } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { setAdmin } from "@/lib/storage";
import { ShieldAlert } from "lucide-react";

/**
 * Wrap user-facing pages. If admin session is active, blocks access
 * and forces the user to either return to the admin panel or log out.
 */
export function AdminLock({ children }: { children: ReactNode }) {
  const isAdmin = useAdmin();
  if (!isAdmin) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 text-center shadow-[var(--shadow-elevated)]">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold">Admin session active</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You are currently signed in as Manager. Logout to use the user account.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link
            to="/manager-access"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Go to Admin Panel
          </Link>
          <Button
            variant="outline"
            onClick={() => setAdmin(false)}
            className="w-full"
          >
            Logout Admin
          </Button>
        </div>
      </div>
    </div>
  );
}
