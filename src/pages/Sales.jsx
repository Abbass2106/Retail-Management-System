import { useState } from "react";
import { Search, Plus, Minus, Trash2 } from "lucide-react";
import { Card, Btn, Badge, Field, inp, Table, Th, Td, PageControls } from "../components/ui";
import { Spinner, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { products as productApi, sales as salesApi } from "../api";
import { apiError } from "../api/client";
import { PAY, fmt, fmtTime } from "../data";
import { stockTone } from "../utils";
import Receipt from "./Receipt";

export default function Sales() {
  const prod = useAsync(() => productApi.list(), []);
  const mine = useAsync(() => salesApi.mine(50), []);
  const products = prod.data || [];
  const [q, setQ] = useState(""); const [cart, setCart] = useState([]); const [method, setMethod] = useState(""); const [ref, setRef] = useState("");
  const [saleDiscount, setSaleDiscount] = useState(""); const [receipt, setReceipt] = useState(null); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [recentPage, setRecentPage] = useState(1);

  const list = products.filter((p) => (p.name + p.category).toLowerCase().includes(q.toLowerCase()));
  const stockOf = (id) => products.find((p) => p.id === id)?.qty ?? 0;
  const add = (p) => setCart((c) => {
    const existing = c.find((i) => i.id === p.id);
    if (existing) {
      if (existing.qty >= p.qty) return c;
      return c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i));
    }
    if (p.qty <= 0) return c;
    return [...c, { id: p.id, name: p.name, price: p.price, qty: 1, discount: 0 }];
  });
  const chg = (id, d) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(stockOf(id), i.qty + d)) } : i)));
  const unitDisc = (i) => Math.min(i.price, Math.max(0, Number(i.discount) || 0));

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const itemDiscount = cart.reduce((s, i) => s + i.qty * unitDisc(i), 0);
  const discounted = subtotal - itemDiscount;
  const appliedSale = Math.min(discounted, Math.max(0, Number(saleDiscount) || 0));
  const total = discounted - appliedSale; // preview only: the server recalculates and is the source of truth

  const complete = async () => {
    setBusy(true); setError("");
    try {
      const sale = await salesApi.create(cart.map((i) => ({ ...i, discount: unitDisc(i) })), method, ref, appliedSale);
      setReceipt(sale); setCart([]); setMethod(""); setRef(""); setSaleDiscount(""); setRecentPage(1);
      prod.reload(); mine.reload(); // refresh stock and history from the server
    } catch (e) { setError(apiError(e)); prod.reload(); } finally { setBusy(false); }
  };

  let recentTransactions;
  if (mine.loading && !mine.data) {
    recentTransactions = <Spinner />;
  } else if (!mine.data?.length) {
    recentTransactions = <p className="text-sm text-slate-600">No transactions recorded by you yet.</p>;
  } else {
    recentTransactions = (
      <>
        <Table head={<><Th>Receipt</Th><Th>Date &amp; time</Th><Th>Payment</Th><Th>Status</Th><Th right>Total</Th></>}>
          {mine.data.slice((recentPage - 1) * 5, recentPage * 5).map((s) => (
            <tr key={s.id}>
              <Td className="font-medium text-slate-900">{s.receipt_no}</Td>
              <Td>{fmtTime(s.created_at)}</Td>
              <Td>{s.payment_method}</Td>
              <Td><Badge tone={s.status === "Completed" ? "green" : "red"}>{s.status}</Badge></Td>
              <Td right className="font-medium">{fmt(s.total)}</Td>
            </tr>
          ))}
        </Table>
        <PageControls page={recentPage} pages={Math.ceil(mine.data.length / 5)} onPageChange={setRecentPage} disabled={mine.loading} />
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="relative mb-4"><Search size={16} className="absolute left-3 top-3 text-slate-500" /><input aria-label="Search products" className={inp + " pl-9"} placeholder="Search products by name or category" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {prod.loading && !prod.data && <Spinner label="Loading products" />}
          <ErrorNote message={prod.error} onRetry={prod.reload} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((p) => (
              <button key={p.id} disabled={p.qty === 0} onClick={() => add(p)} className="cursor-pointer rounded-lg border border-slate-200 bg-white p-4 text-left transition hover:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-40">
                <p className="text-sm font-medium text-slate-900">{p.name}</p><p className="text-xs text-slate-600">{p.category}</p>
                <div className="mt-3 flex items-end justify-between"><span className="font-semibold text-teal-800">{fmt(p.price)}</span><Badge tone={stockTone(p)}>{p.qty} in stock</Badge></div>
              </button>))}
            {prod.data && list.length === 0 && <p className="text-sm text-slate-600">No products match "{q}".</p>}
          </div>
        </div>
        <Card title="Current sale" className="h-fit lg:col-span-2">
          {cart.length === 0 ? <p className="text-sm text-slate-600">The cart is empty. Select products to start a sale.</p> : (
            <ul className="divide-y divide-slate-100">{cart.map((i) => (
              <li key={i.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 text-sm">
                <div className="min-w-0"><p className="break-words font-medium text-slate-800">{i.name}</p><p className="text-xs text-slate-600">{fmt(i.price)} each</p></div>
                <button aria-label={`Remove ${i.name}`} onClick={() => setCart(cart.filter((x) => x.id !== i.id))} className="cursor-pointer justify-self-end p-2 text-slate-500 hover:text-red-600"><Trash2 size={15} /></button>
                <div className="flex items-center gap-1"><button aria-label={`Decrease ${i.name} quantity`} onClick={() => chg(i.id, -1)} className="cursor-pointer rounded border border-slate-300 p-2 hover:bg-slate-50"><Minus size={13} /></button><span className="w-7 text-center">{i.qty}</span><button aria-label={`Increase ${i.name} quantity`} onClick={() => chg(i.id, 1)} className="cursor-pointer rounded border border-slate-300 p-2 hover:bg-slate-50"><Plus size={13} /></button></div>
                <span className="text-right font-medium">{fmt(i.qty * (i.price - unitDisc(i)))}</span>
                <label className="col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-slate-700"><span>Discount per item (TSh)</span>
                  <input type="number" min="0" max={i.price} className={inp + " w-32"} value={i.discount} onChange={(e) => setCart((items) => items.map((x) => x.id === i.id ? { ...x, discount: e.target.value } : x))} /></label>
              </li>))}</ul>)}
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Item discounts</span><span>−{fmt(itemDiscount)}</span></div>
            <label className="flex items-center justify-between gap-3 text-slate-700"><span>Sale discount (TSh)</span><input type="number" min="0" className={inp + " w-32"} value={saleDiscount} onChange={(e) => setSaleDiscount(e.target.value)} /></label>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-semibold text-slate-900"><span>Total</span><span>{fmt(total)}</span></div>
          </div>
          <p className="mb-2 mt-5 text-sm font-medium text-slate-700">Payment method</p>
          <div className="grid grid-cols-2 gap-2">{PAY.map((m) => (
            <button key={m} aria-pressed={method === m} onClick={() => setMethod(m)} className={`cursor-pointer rounded-md border px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-teal-500 ${method === m ? "border-teal-700 bg-teal-50 font-medium text-teal-900" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>{m}</button>))}</div>
          {method && method !== "Cash" && <div className="mt-3"><Field label="Transaction reference (optional)"><input className={inp} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Code from the customer's confirmation message" /></Field></div>}
          <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-900">Selecting a payment method only records it. Confirm the money was received before completing the sale.</p>
          <div className="mt-3"><ErrorNote message={error} /></div>
          <Btn className="mt-4 w-full" disabled={!cart.length || !method || busy} onClick={complete}>{busy ? "Saving sale…" : "Complete sale"}</Btn>
        </Card>
      </div>
      <Card title="My recent transactions">
        {recentTransactions}
      </Card>
      {receipt && <Receipt sale={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
