import { LayoutDashboard, ShoppingCart, Package, Boxes, BarChart3, History, Users } from "lucide-react";

export const PAY = ["M-Pesa", "Mixx by Yas", "HaloPesa", "Airtel Money", "Cash"];
export const SUPPLIERS = ["Azam Distributors", "Bakhresa Foods", "Coca-Cola Kwanza", "Local Wholesalers"];
export const TZ = "Africa/Dar_es_Salaam";
export const fmt = (n) => "TSh " + Math.round(n || 0).toLocaleString();
export const dayStr = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString("en-CA", { timeZone: TZ });
export const fmtTime = (iso) => new Date(iso).toLocaleString("en-GB", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });
export const statusTone = { "Low stock": "red", "Running low": "amber", OK: "green" };

export const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["Administrator", "Manager"] },
  { id: "sales", label: "Sales", icon: ShoppingCart, roles: ["Manager", "Cashier"] },
  { id: "products", label: "Products", icon: Package, roles: ["Administrator", "Manager"] },
  { id: "inventory", label: "Inventory", icon: Boxes, roles: ["Administrator", "Manager"] },
  { id: "reports", label: "Reports", icon: BarChart3, roles: ["Administrator", "Manager"] },
  { id: "users", label: "Users", icon: Users, roles: ["Administrator"] },
  { id: "history", label: "Sales history", icon: History, roles: ["Administrator", "Manager", "Cashier"] },
];
