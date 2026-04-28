import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdmin, useOrders, useProducts } from "@/lib/hooks";
import {
  addProduct,
  setAdmin,
  setOrderStatus,
  updateProduct,
  type Order,
  type Product,
} from "@/lib/storage";

export const Route = createLazyFileRoute("/manager-access")({
  component: AdminPage,
});

const ADMIN_PIN = "001122";

function AdminPage() {
  const isAdmin = useAdmin();
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === ADMIN_PIN) {
              setAdmin(true);
              setErr(null);
            } else setErr("Invalid PIN");
          }}
          className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-[var(--shadow-elevated)]"
        >
          <h2 className="text-lg font-semibold mb-1 text-center">Manager Access</h2>
          <p className="text-xs text-muted-foreground text-center mb-4">
            Logging in as admin will lock the user account until logout.
          </p>
          <Label htmlFor="pin">Enter PIN</Label>
          <Input id="pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
          {err && <p className="text-sm text-destructive mt-2">{err}</p>}
          <Button type="submit" className="w-full mt-4 bg-primary text-primary-foreground">Unlock</Button>
          <div className="mt-3 text-center">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">← Back</Link>
          </div>
        </form>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const products = useProducts();
  const orders = useOrders();
  const [tab, setTab] = useState<"products" | "orders">("orders");

  return (
    <div className="min-h-screen bg-background pb-10">
      <header className="sticky top-0 z-30 border-b bg-primary text-primary-foreground">
        <div className="mx-auto max-w-2xl px-4 py-3 flex items-center justify-between">
          <h1 className="font-semibold">Admin Panel</h1>
          <button
            onClick={() => setAdmin(false)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary-foreground/10 hover:bg-primary-foreground/20 px-2.5 py-1.5 text-xs font-medium"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
        <div className="mx-auto max-w-2xl px-4 flex gap-1">
          <TabBtn active={tab === "orders"} onClick={() => setTab("orders")}>
            Orders ({orders.length})
          </TabBtn>
          <TabBtn active={tab === "products"} onClick={() => setTab("products")}>
            Products ({products.length})
          </TabBtn>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-4">
        {tab === "products" ? <ProductsAdmin products={products} /> : <OrdersAdmin orders={orders} />}
      </main>
    </div>
  );
}

function TabBtn({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
        active ? "border-accent text-primary-foreground" : "border-transparent text-primary-foreground/60 hover:text-primary-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function ProductsAdmin({ products }: { products: Product[] }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const pr = parseFloat(price);
    const st = parseInt(stock, 10);
    if (!name.trim() || isNaN(pr) || isNaN(st)) return;
    addProduct({ name: name.trim(), price: pr, stock: st });
    setName(""); setPrice(""); setStock("");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="rounded-lg border bg-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-2">
        <Input placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} className="sm:col-span-2" />
        <Input placeholder="Price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input placeholder="Stock" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} />
        <Button type="submit" className="sm:col-span-4 bg-accent text-accent-foreground hover:bg-accent/90">Add Product</Button>
      </form>

      <ul className="space-y-2">
        {products.map((p) => (
          <AdminProductRow key={p.id} p={p} />
        ))}
      </ul>
    </div>
  );
}

function AdminProductRow({ p }: { p: Product }) {
  const [price, setPriceV] = useState(p.price.toString());
  const [stock, setStockV] = useState(p.stock.toString());
  const save = () => {
    const pr = parseFloat(price);
    const st = parseInt(stock, 10);
    if (!isNaN(pr)) updateProduct(p.id, { price: pr });
    if (!isNaN(st)) updateProduct(p.id, { stock: st });
  };
  return (
    <li className="flex items-center gap-2 rounded-lg border bg-card p-3">
      <div className="flex-1 min-w-0 font-medium truncate">{p.name}</div>
      <Input value={price} onChange={(e) => setPriceV(e.target.value)} className="w-20 h-9" inputMode="decimal" />
      <Input value={stock} onChange={(e) => setStockV(e.target.value)} className="w-20 h-9" inputMode="numeric" />
      <Button size="sm" onClick={save} variant="outline" className="h-9">Save</Button>
    </li>
  );
}

function OrdersAdmin({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <p className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
        No orders yet.
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {orders.map((o) => (
        <li key={o.id} className="rounded-lg border bg-card p-4">
          <div className="flex justify-between mb-1">
            <div>
              <div className="font-semibold flex items-center gap-2">
                {o.pharmacyName}
                <StatusBadge status={o.status} />
              </div>
              <div className="text-xs text-muted-foreground">
                {o.phone} · {new Date(o.timestamp).toLocaleString()}
              </div>
            </div>
            <div className="text-right font-bold">৳{o.total.toFixed(2)}</div>
          </div>
          <div className="text-sm text-muted-foreground border-t pt-2 mt-2">
            {o.items.map((i) => `${i.name}×${i.qty}`).join(", ")}
          </div>
          <div className="text-xs text-muted-foreground mt-1">📍 {o.address}</div>

          {o.status === "pending" ? (
            <div className="mt-3 flex gap-2">
              <Button
                size="sm"
                onClick={() => setOrderStatus(o.id, "accepted")}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Check className="h-4 w-4 mr-1" /> Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setOrderStatus(o.id, "rejected")}
                className="flex-1 border-destructive/40 text-destructive hover:bg-destructive/10"
              >
                <X className="h-4 w-4 mr-1" /> Reject
              </Button>
            </div>
          ) : (
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => setOrderStatus(o.id, "pending")}
                className="text-xs text-muted-foreground hover:text-foreground underline"
              >
                Reset to pending
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function StatusBadge({ status }: { status: "pending" | "accepted" | "rejected" }) {
  const cfg = {
    pending: "bg-primary-foreground/15 text-primary-foreground",
    accepted: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300",
    rejected: "bg-destructive/20 text-destructive",
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-muted text-foreground ${cfg[status]}`}>
      {status}
    </span>
  );
}
