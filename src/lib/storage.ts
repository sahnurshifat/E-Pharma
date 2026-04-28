// localStorage persistence layer with event-based reactivity

export type Profile = {
  name: string;
  phone: string;
  address: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  qty: number;
};

export type OrderStatus = "pending" | "accepted" | "rejected";

export type Order = {
  id: string;
  items: CartItem[];
  pharmacyName: string;
  address: string;
  phone: string;
  total: number;
  timestamp: number;
  status: OrderStatus;
};

const KEYS = {
  profile: "em_profile",
  products: "em_products",
  cart: "em_cart",
  orders: "em_orders",
  admin: "em_admin",
} as const;

const SEED_PRODUCTS: Product[] = [
  { id: "p1", name: "Napa", price: 1.5, stock: 500 },
  { id: "p2", name: "Seclo", price: 6.0, stock: 300 },
  { id: "p3", name: "Sergel", price: 7.0, stock: 250 },
  { id: "p4", name: "Fenadin", price: 9.0, stock: 200 },
  { id: "p5", name: "Entacyd", price: 4.5, stock: 400 },
  { id: "p6", name: "Alatrol", price: 2.5, stock: 350 },
  { id: "p7", name: "Monas", price: 18.0, stock: 150 },
  { id: "p8", name: "Azithrocin", price: 35.0, stock: 120 },
  { id: "p9", name: "Pantonix", price: 7.5, stock: 280 },
  { id: "p10", name: "Oral Saline", price: 6.0, stock: 600 },
];

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("em:storage", { detail: { key } }));
}

// Profile
export const getProfile = () => read<Profile | null>(KEYS.profile, null);
export const setProfile = (p: Profile) => write(KEYS.profile, p);

// Products (seed once at module load — no event dispatch during reads)
if (isBrowser()) {
  const existing = read<Product[] | null>(KEYS.products, null);
  if (!existing || existing.length === 0) {
    localStorage.setItem(KEYS.products, JSON.stringify(SEED_PRODUCTS));
  }
}
export const getProducts = (): Product[] => read<Product[]>(KEYS.products, SEED_PRODUCTS);
export const setProducts = (list: Product[]) => write(KEYS.products, list);

export const addProduct = (p: Omit<Product, "id">) => {
  const list = getProducts();
  const next = [...list, { ...p, id: `p${Date.now()}` }];
  setProducts(next);
};
export const updateProduct = (id: string, patch: Partial<Product>) => {
  setProducts(getProducts().map((p) => (p.id === id ? { ...p, ...patch } : p)));
};

// Cart
export const getCart = () => read<CartItem[]>(KEYS.cart, []);
export const setCart = (c: CartItem[]) => write(KEYS.cart, c);

// Orders
export const getOrders = (): Order[] =>
  read<Order[]>(KEYS.orders, []).map((o) => ({ ...o, status: o.status ?? "pending" }));
export const addOrder = (o: Order) => write(KEYS.orders, [o, ...getOrders()]);
export const setOrderStatus = (id: string, status: OrderStatus) =>
  write(KEYS.orders, getOrders().map((o) => (o.id === id ? { ...o, status } : o)));

// Admin session (persists across reloads; user must explicitly logout)
export const getAdmin = (): boolean => read<boolean>(KEYS.admin, false);
export const setAdmin = (v: boolean) => write(KEYS.admin, v);

export const STORAGE_KEYS = KEYS;
