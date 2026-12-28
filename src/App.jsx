import { useState } from "react";
import { LogOut } from "lucide-react";
import { NAV } from "./data";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { Spinner } from "./components/feedback";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Sales from "./pages/Sales";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import SalesHistory from "./pages/SalesHistory";

function Shell() {
  const { user, booting, logout } = useAuth();
  const [page, setPage] = useState("");
  if (booting) return <div className="flex min-h-[100dvh] items-center justify-center"><Spinner label="Restoring your session" /></div>;
  if (!user) return <Login />;

  const nav = NAV.filter((n) => n.roles.includes(user.role));
  const current = nav.find((n) => n.id === page) || nav[0]; // cashier lands on Sales, others on Dashboard
  return (
    <div className="flex h-[100dvh] overflow-hidden bg-gradient-to-br from-slate-50 via-white to-teal-50 text-slate-800">
      <Sidebar nav={nav} current={current.id} onSelect={setPage} user={user} onSignOut={logout} />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-20 flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-2 py-2 backdrop-blur sm:px-6 sm:py-4">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{current.label}</h1>
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <select aria-label="Navigate to page" value={current.id} onChange={(e) => setPage(e.target.value)} className="max-w-[9rem] rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm">{nav.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select>
            <button onClick={logout} aria-label="Sign out" className="cursor-pointer rounded-md border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600"><LogOut size={16} /></button>
          </div>
          <p className="hidden text-sm text-slate-600 md:block">{user.name} · {user.role}</p>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain p-2 sm:p-6">
          {/* key forces a fresh fetch whenever you switch pages */}
          {current.id === "dashboard" && <Dashboard key="d" />}
          {current.id === "sales" && <Sales key="s" user={user} />}
          {current.id === "products" && <Products key="p" />}
          {current.id === "inventory" && <Inventory key="i" />}
          {current.id === "reports" && <Reports key="r" />}
          {current.id === "users" && <Users key="u" me={user} />}
          {current.id === "history" && <SalesHistory key="h" />}
        </main>
      </div>
    </div>
  );
}
export default function App() { return <AuthProvider><Shell /></AuthProvider>; }
