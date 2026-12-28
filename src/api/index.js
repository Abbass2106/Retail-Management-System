import { http } from "./client";

const num = (v) => Number(v) || 0;
// API field names -> the names the UI already uses
const toProduct = (p) => ({ id: p.id, name: p.name, category: p.category, price: p.selling_price, cost: p.cost_price, qty: p.quantity, min: p.min_stock_level });
const body = (f) => ({ name: f.name, category: f.category, selling_price: num(f.price), cost_price: num(f.cost), min_stock_level: num(f.min) });
const d = (r) => r.data;

export const auth = {
  login: (username, password) => http.post("/auth/login", { username, password, device_name: "web" }).then(d),
  me: () => http.get("/auth/me").then(d),
  logout: () => http.post("/auth/logout"),
};

export const products = {
  list: (params) => http.get("/products", { params: { limit: 100, ...params } }).then((r) => r.data.data.map(toProduct)),
  create: (f) => http.post("/products", { ...body(f), opening_quantity: num(f.qty) }).then((r) => toProduct(r.data)),
  update: (id, f) => http.patch(`/products/${id}`, body(f)).then((r) => toProduct(r.data)),
  deactivate: (id) => http.delete(`/products/${id}`).then(d),
};

export const inventory = {
  list: () => http.get("/inventory", { params: { limit: 100 } }).then((r) => r.data.data),
  lowStock: () => http.get("/inventory/low-stock").then((r) => r.data.data),
  movements: (limit = 12) => http.get("/inventory/movements", { params: { limit } }).then((r) => r.data.data),
  receive: (f) => http.post("/inventory/receive", { product_id: f.id, quantity: num(f.qty), supplier_name: f.supplier, ...(f.unitCost ? { unit_cost: num(f.unitCost) } : {}) }).then(d),
  adjust: (f) => http.post("/inventory/adjust", { product_id: f.id, quantity_change: num(f.qty), reason: f.reason }).then(d),
};

export const sales = {
  create: (cart, method, reference, saleDiscount) =>
    http.post("/sales", {
      items: cart.map((i) => ({ product_id: i.id, quantity: i.qty, discount_per_unit: num(i.discount) })),
      sale_discount: num(saleDiscount),
      payment: { method, ...(method !== "Cash" && reference ? { reference } : {}) },
    }).then(d),
  mine: (limit = 10) => http.get("/sales/mine", { params: { limit } }).then((r) => r.data.data),
  list: (params) => http.get("/sales", { params }).then(d),
  get: (id) => http.get(`/sales/${id}`).then(d),
};

export const dashboard = { get: (params) => http.get("/dashboard", { params }).then(d) };

export const reports = {
  summary: (r) => http.get("/reports/summary", { params: r }).then(d),
  payments: (r) => http.get("/reports/payment-methods", { params: r }).then(d),
  best: (r) => http.get("/reports/best-sellers", { params: { ...r, limit: 6 } }).then((x) => x.data.data),
  inventory: () => http.get("/reports/inventory").then(d),
  csv: (r) => http.get("/reports/sales.csv", { params: r, responseType: "blob", headers: { Accept: "text/csv" } }).then(d),
};

export const users = {
  list: () => http.get("/users", { params: { limit: 100 } }).then((r) => r.data.data),
  create: (f) => http.post("/users", f).then(d),
  update: (id, patch) => http.patch(`/users/${id}`, patch).then(d),
};
