import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Plus, Minus, Package } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProfileGate } from "@/components/ProfileGate";
import { AdminLock } from "@/components/AdminLock";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCart, useCartActions, useProducts } from "@/lib/hooks";
import type { Product } from "@/lib/storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "E-Medicine — B2B Pharmacy Ordering" },
      { name: "description", content: "Fast B2B pharmacy ordering app. Browse products, build your cart, place orders in seconds." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AdminLock>
      <ProfileGate>
        <Catalog />
      </ProfileGate>
    </AdminLock>
  );
}

function Catalog() {
  const products = useProducts();
  const cart = useCart();
  const { add, setQty } = useCartActions();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return products;
    return products.filter((p) => p.name.toLowerCase().includes(term));
  }, [products, q]);

  const qtyFor = (id: string) => cart.find((c) => c.productId === id)?.qty ?? 0;

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  return (
    <AppShell
      title="Products"
      right={
        <Link to="/cart" className="text-xs font-medium text-accent hover:underline">
          Cart ৳{subtotal.toFixed(2)}
        </Link>
      }
    >
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search medicines..."
          className="pl-9 bg-card"
        />
      </div>

      <ul className="grid grid-cols-1 gap-2">
        {filtered.map((p) => (
          <ProductRow key={p.id} p={p} qty={qtyFor(p.id)} onAdd={() => add(p)} onSet={(n) => setQty(p.id, n)} />
        ))}
        {filtered.length === 0 && (
          <li className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
            <Package className="mx-auto mb-2 h-8 w-8 opacity-40" />
            No products match "{q}"
          </li>
        )}
      </ul>
    </AppShell>
  );
}

function ProductRow({ p, qty, onAdd, onSet }: { p: Product; qty: number; onAdd: () => void; onSet: (n: number) => void }) {
  return (
    <li className="flex items-center justify-between rounded-lg border bg-card p-3 shadow-[var(--shadow-card)]">
      <div className="min-w-0">
        <div className="font-medium truncate">{p.name}</div>
        <div className="text-sm text-muted-foreground">
          ৳{p.price.toFixed(2)} · <span className={p.stock > 0 ? "" : "text-destructive"}>Stock: {p.stock}</span>
        </div>
      </div>
      {qty === 0 ? (
        <Button size="sm" onClick={onAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 h-8">
          Add
        </Button>
      ) : (
        <div className="flex items-center gap-1.5">
          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onSet(qty - 1)}>
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="w-6 text-center text-sm font-semibold">{qty}</span>
          <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => onSet(qty + 1)}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </li>
  );
}
