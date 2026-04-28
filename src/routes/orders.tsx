import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ProfileGate } from "@/components/ProfileGate";
import { AdminLock } from "@/components/AdminLock";
import { Input } from "@/components/ui/input";
import { useOrders } from "@/lib/hooks";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My Orders — E-Medicine" }, { name: "description", content: "View your order history." }] }),
  component: () => (
    <AdminLock>
      <ProfileGate>
        <OrdersPage />
      </ProfileGate>
    </AdminLock>
  ),
});

function OrdersPage() {
  const orders = useOrders();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return orders;
    return orders.filter((o) => o.pharmacyName.toLowerCase().includes(term));
  }, [orders, q]);

  return (
    <AppShell title="My Orders">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by pharmacy name..." className="mb-4 bg-card" />
      {filtered.length === 0 ? (
        <p className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((o) => (
            <li key={o.id} className="rounded-lg border bg-card p-4 shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold flex items-center gap-2">
                    {o.pharmacyName}
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="text-xs text-muted-foreground">{new Date(o.timestamp).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">৳{o.total.toFixed(2)}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">{o.id}</div>
                </div>
              </div>
              <ul className="text-sm space-y-0.5 border-t pt-2">
                {o.items.map((i) => (
                  <li key={i.productId} className="flex justify-between text-muted-foreground">
                    <span>{i.name} × {i.qty}</span>
                    <span>৳{(i.price * i.qty).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">📍 {o.address}</div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}

function StatusBadge({ status }: { status: "pending" | "accepted" | "rejected" }) {
  const cfg = {
    pending: "bg-muted text-muted-foreground",
    accepted: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    rejected: "bg-destructive/15 text-destructive",
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg[status]}`}>
      {status}
    </span>
  );
}
