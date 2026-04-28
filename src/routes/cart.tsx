import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProfileGate } from "@/components/ProfileGate";
import { AdminLock } from "@/components/AdminLock";
import { Button } from "@/components/ui/button";
import { useCart, useCartActions, useProfile } from "@/lib/hooks";
import { addOrder, type Order } from "@/lib/storage";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — E-Medicine" }, { name: "description", content: "Review your order before placing it." }] }),
  component: () => (
    <AdminLock>
      <ProfileGate>
        <CartPage />
      </ProfileGate>
    </AdminLock>
  ),
});

const WHATSAPP_NUMBER = "8801838408542";

function CartPage() {
  const cart = useCart();
  const profile = useProfile()!;
  const { setQty, remove, clear } = useCartActions();
  const navigate = useNavigate();

  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const placeOrder = () => {
    if (cart.length === 0) return;

    // Snapshot cart BEFORE clearing (clear() empties the array used below)
    const snapshot = cart.slice();
    const snapshotTotal = total;

    // 1) Build message FIRST (while we still have user-gesture context)
    const lines = snapshot
      .map((c) => `${c.name} x ${c.qty} = ৳${(c.price * c.qty).toFixed(2)}`)
      .join("\n");
    const msg =
      `📦 E-MEDICINE ORDER\n` +
      `--------------------------\n` +
      `PHARMACY: ${profile.name}\n` +
      `ITEMS:\n${lines}\n` +
      `TOTAL: ৳${snapshotTotal.toFixed(2)}\n` +
      `ADDRESS: ${profile.address}\n` +
      `--------------------------\n` +
      `Please confirm delivery.`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

    // 2) Open WhatsApp synchronously inside the click handler (avoids popup blocker)
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) {
      // Fallback if popup blocked
      window.location.href = url;
    }

    // 3) Persist order + clear cart AFTER opening
    const order: Order = {
      id: `o${Date.now()}`,
      items: snapshot,
      pharmacyName: profile.name,
      address: profile.address,
      phone: profile.phone,
      total: snapshotTotal,
      timestamp: Date.now(),
      status: "pending",
    };
    addOrder(order);
    clear();

    // 4) Navigate to orders page
    navigate({ to: "/orders" });
  };

  return (
    <AppShell title="Your Cart">
      {cart.length === 0 ? (
        <div className="rounded-lg border bg-card p-10 text-center">
          <ShoppingCart className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="font-medium">Your cart is empty</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">Add products from the catalog.</p>
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {cart.map((c) => (
              <li key={c.productId} className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-[var(--shadow-card)]">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{c.name}</div>
                  <div className="text-xs text-muted-foreground">৳{c.price.toFixed(2)} each</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setQty(c.productId, c.qty - 1)}>
                    <Minus className="h-3.5 w-3.5" />
                  </Button>
                  <span className="w-6 text-center text-sm font-semibold">{c.qty}</span>
                  <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => setQty(c.productId, c.qty + 1)}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="w-20 text-right text-sm font-semibold">৳{(c.price * c.qty).toFixed(2)}</div>
                <button onClick={() => remove(c.productId)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          <div className="sticky bottom-20 mt-4 rounded-xl border bg-card p-4 shadow-[var(--shadow-elevated)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Grand Total</span>
              <span className="text-xl font-bold">৳{total.toFixed(2)}</span>
            </div>
            <Button onClick={placeOrder} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 h-11 text-base font-semibold">
              Place Order via WhatsApp
            </Button>
          </div>
        </>
      )}
    </AppShell>
  );
}
