import { useState } from "react";
import { Download } from "lucide-react";
import { Card, Btn, Stat, Field, inp } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { reports } from "../api";
import { apiError } from "../api/client";
import { fmt, dayStr } from "../data";

const PRESETS = [["Daily", 1], ["Weekly", 7], ["Monthly", 30]];
const lastDays = (n) => ({ from: dayStr(n - 1), to: dayStr(0) });

export default function Reports() {
  const [range, setRange] = useState(() => lastDays(7));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const { from, to } = range;
  const q = useAsync(
    () => Promise.all([reports.summary(range), reports.payments(range), reports.best(range), reports.inventory()]),
    [from, to]
  );
  // ignore a cleared date field so both ends are always set
  const pick = (key) => (e) => e.target.value && setRange({ ...range, [key]: e.target.value });

  const exportCsv = async () => {
    setBusy(true); setErr("");
    try {
      const blob = await reports.csv(range);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sales_${from}_to_${to}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { setErr(apiError(e)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          {PRESETS.map(([label, n]) => {
            const active = from === dayStr(n - 1) && to === dayStr(0);
            return (
              <Btn key={label} kind={active ? "primary" : "secondary"} aria-pressed={active} onClick={() => setRange(lastDays(n))}>
                {label}
              </Btn>
            );
          })}
          <Field label="From"><input type="date" className={inp} value={from} max={to} onChange={pick("from")} /></Field>
          <Field label="To"><input type="date" className={inp} value={to} min={from} max={dayStr(0)} onChange={pick("to")} /></Field>
        </div>
        <Btn kind="secondary" onClick={exportCsv} disabled={busy}><Download size={15} />{busy ? "Preparing…" : "Export CSV"}</Btn>
      </div>
      <ErrorNote message={err} />

      <Async s={q}>{([sum, pay, best, inv]) => {
        const max = Math.max(...pay.data.map((x) => x.amount), 1);
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Stat highlight label="Revenue" value={fmt(sum.revenue)} />
              <Stat label="Estimated gross profit" value={fmt(sum.gross_profit)} note="Revenue minus cost and sale discounts" />
              <Stat label="Completed sales" value={sum.completed_sales} note={`Average ${fmt(sum.average_sale)}`} />
              <Stat label="Units sold" value={sum.units_sold} />
              <Stat label="Cost of goods" value={fmt(sum.cost_of_goods)} />
              <Stat label="Discounts given" value={fmt(sum.item_discount + sum.sale_discount)} note={`Items ${fmt(sum.item_discount)} · Sales ${fmt(sum.sale_discount)}`} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Payment-method breakdown">
                <ul className="space-y-3">{pay.data.map((m) => (
                  <li key={m.method} className="text-sm">
                    <div className="mb-1 flex justify-between"><span>{m.method} <span className="text-slate-600">({m.sales_count})</span></span><span className="text-slate-600">{fmt(m.amount)}</span></div>
                    <div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-gradient-to-r from-teal-600 to-emerald-400" style={{ width: `${(m.amount / max) * 100}%` }} /></div>
                  </li>
                ))}</ul>
              </Card>
              <Card title="Best sellers">
                {best.length === 0 ? <p className="text-sm text-slate-600">No sales in this period.</p> : (
                  <ul className="divide-y divide-slate-100">{best.map((p) => (
                    <li key={p.product_id} className="flex justify-between py-2 text-sm"><span>{p.name}</span><span className="text-slate-600">{p.units_sold} units</span></li>
                  ))}</ul>
                )}
              </Card>
            </div>

            <Card title="Inventory & low-stock report (current)">
              <p className="text-sm text-slate-700">Stock value at cost: <b>{fmt(inv.stock_value_at_cost)}</b> · at retail: <b>{fmt(inv.stock_value_at_retail)}</b> · Out of stock: <b>{inv.out_of_stock_count}</b> · Low-stock items: <b>{inv.low_stock.map((p) => p.name).join(", ") || "None"}</b></p>
            </Card>
          </div>
        );
      }}</Async>
    </div>
  );
}