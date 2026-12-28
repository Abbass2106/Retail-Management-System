import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, Btn, Field, inp, Table, Th, Td, Stat, PageControls } from "../components/ui";
import { Async } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { dashboard, inventory } from "../api";
import { fmt, fmtTime, dayStr } from "../data";

const PRESETS = [["Today", 1], ["Last 7 days", 7], ["Last 30 days", 30]];
const lastDays = (n) => ({ from: dayStr(n - 1), to: dayStr(0) });

export default function Dashboard() {
  const [range, setRange] = useState(() => lastDays(1));
  const [latestPage, setLatestPage] = useState(1);
  const { from, to } = range;
  const q = useAsync(
    () => Promise.all([dashboard.get({ from, to }), inventory.lowStock()]),
    [from, to]
  );
  // ignore a cleared date field so both ends are always set
  const pick = (key) => (e) => {
    if (e.target.value) {
      setRange({ ...range, [key]: e.target.value });
      setLatestPage(1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        {PRESETS.map(([label, n]) => {
          const active = from === dayStr(n - 1) && to === dayStr(0);
          return (
            <Btn key={label} kind={active ? "primary" : "secondary"} aria-pressed={active} onClick={() => { setRange(lastDays(n)); setLatestPage(1); }}>
              {label}
            </Btn>
          );
        })}
        <Field label="From"><input type="date" className={inp} value={from} max={to} onChange={pick("from")} /></Field>
        <Field label="To"><input type="date" className={inp} value={to} min={from} max={dayStr(0)} onChange={pick("to")} /></Field>
      </div>

      <Async s={q}>{([d, low]) => {
        const top = d.top_products;
        const period = d.range.from === d.range.to ? d.range.from : `${d.range.from} to ${d.range.to}`;
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat highlight label="Sales" value={fmt(d.total_sales)} note={period} />
              <Stat label="Transactions" value={d.total_transactions} note={period} />
              <Stat label="Low-stock products" value={d.low_stock_count} note="Current stock, at or below minimum" />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Low stock">
                {low.length === 0 ? <p className="text-sm text-slate-600">All products are above their minimum level.</p> : (
                  <ul className="divide-y divide-slate-100">{low.map((p) => (
                    <li key={p.product_id ?? p.id} className="flex flex-wrap items-center justify-between gap-1 py-2.5 text-sm">
                      <span className="flex min-w-0 items-center gap-2 break-words text-slate-800"><AlertTriangle size={15} className="shrink-0 text-red-600" />{p.name}</span>
                      <span className="ml-auto text-slate-600">{p.quantity} left (min {p.min_stock_level})</span>
                    </li>
                  ))}</ul>
                )}
              </Card>
              <Card title="Best-selling products">
                {top.length === 0 ? <p className="text-sm text-slate-600">No sales recorded in this period.</p> : (
                  <ul className="space-y-3">{top.map((p) => (
                    <li key={p.product_id} className="text-sm">
                      <div className="mb-1 flex justify-between"><span className="text-slate-800">{p.name}</span><span className="text-slate-600">{p.units_sold} sold</span></div>
                      <div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-gradient-to-r from-teal-600 to-emerald-400" style={{ width: `${(p.units_sold / top[0].units_sold) * 100}%` }} /></div>
                    </li>
                  ))}</ul>
                )}
              </Card>
            </div>

            <Card title="Latest transactions">
              <Table head={<><Th>Receipt</Th><Th>Date</Th><Th>Payment</Th><Th>Cashier</Th><Th right>Total</Th></>}>
                {d.latest_sales.slice((latestPage - 1) * 5, latestPage * 5).map((s) => (
                  <tr key={s.id}><Td>{s.receipt_no}</Td><Td>{fmtTime(s.created_at)}</Td><Td>{s.payment_method}</Td><Td>{s.cashier.name}</Td><Td right>{fmt(s.total)}</Td></tr>
                ))}
              </Table>
              <PageControls page={latestPage} pages={Math.ceil(d.latest_sales.length / 5)} onPageChange={setLatestPage} />
            </Card>
          </div>
        );
      }}</Async>
    </div>
  );
}