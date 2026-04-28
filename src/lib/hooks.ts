import { useCallback, useSyncExternalStore } from "react";
import * as S from "./storage";

// Cached snapshots — must remain stable across renders unless a write occurs.
const cache: Record<string, unknown> = {};

function subscribe(cb: () => void) {
  const handler = () => {
    // Invalidate all caches on any storage change
    for (const k of Object.keys(cache)) delete cache[k];
    cb();
  };
  window.addEventListener("em:storage", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("em:storage", handler);
    window.removeEventListener("storage", handler);
  };
}

function makeHook<T>(key: string, getter: () => T, server: T) {
  const getSnapshot = () => {
    if (!(key in cache)) cache[key] = getter();
    return cache[key] as T;
  };
  // Stable server snapshot reference (must not change across calls)
  const getServer = () => server;
  void getServer;
  return () => useSyncExternalStore(subscribe, getSnapshot, () => server);
}

export const useProfile = makeHook<S.Profile | null>("profile", S.getProfile, null);
export const useProducts = makeHook<S.Product[]>("products", S.getProducts, []);
export const useCart = makeHook<S.CartItem[]>("cart", S.getCart, []);
export const useOrders = makeHook<S.Order[]>("orders", S.getOrders, []);
export const useAdmin = makeHook<boolean>("admin", S.getAdmin, false);

export function useCartActions() {
  const add = useCallback((p: S.Product, qty = 1) => {
    const cart = S.getCart();
    const existing = cart.find((c) => c.productId === p.id);
    if (existing) {
      S.setCart(cart.map((c) => (c.productId === p.id ? { ...c, qty: c.qty + qty } : c)));
    } else {
      S.setCart([...cart, { productId: p.id, name: p.name, price: p.price, qty }]);
    }
  }, []);
  const remove = useCallback((productId: string) => {
    S.setCart(S.getCart().filter((c) => c.productId !== productId));
  }, []);
  const setQty = useCallback(
    (productId: string, qty: number) => {
      if (qty <= 0) return remove(productId);
      S.setCart(S.getCart().map((c) => (c.productId === productId ? { ...c, qty } : c)));
    },
    [remove],
  );
  const clear = useCallback(() => S.setCart([]), []);
  return { add, remove, setQty, clear };
}
