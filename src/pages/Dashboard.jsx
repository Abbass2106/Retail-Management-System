import { AlertTriangle } from "lucide-react";
import { Card, Table, Th, Td, Stat } from "../components/ui";
import { Async } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { dashboard, inventory } from "../api";
import { fmt, fmtTime } from "../data";

export default function Dashboard() {
  const q = useAsync(() => Promise.all([dashboard.get(), inventory.lowStock()]), []);
  return (
    <Async s={q}>{([d, low]) => {
      const top = d.top_products;
      return (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total sales (today)" value={fmt(d.total_sales)} />
            <Stat highlight label="Today's revenue" value={fmt(d.today_revenue)} />
            <Stat label="Transactions today" value={d.today_transactions} />
            <Stat label="Low-stock products" value={d.low_stock_count} note="At or below minimum level" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Low stock">
              {low.length === 0 ? <p className="text-sm text-slate-600">All products are above their minimum level.</p> : (
                <ul className="divide-y divide-slate-100">{low.map((p) => (
                  <li key={p.product_id ?? p.id} className="flex items-center justify-between py-2.5 text-sm"><span className="flex items-center gap-2 text-slate-800"><AlertTriangle size={15} className="text-red-600" />{p.name}</span><span className="text-slate-600">{p.quantity} left (min {p.min_stock_level})</span></li>
                ))}</ul>)}
            </Card>
            <Card title="Best-selling products">
              {top.length === 0 ? <p className="text-sm text-slate-600">No sales recorded in this period yet.</p> : (
                <ul className="space-y-3">{top.map((p) => (
                  <li key={p.product_id} className="text-sm"><div className="mb-1 flex justify-between"><span className="text-slate-800">{p.name}</span><span className="text-slate-600">{p.units_sold} sold</span></div><div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-gradient-to-r from-teal-600 to-emerald-400" style={{ width: `${(p.units_sold / top[0].units_sold) * 100}%` }} /></div></li>
                ))}</ul>)}
            </Card>
          </div>
          <Card title="Recent transactions">
            <Table head={<><Th>Receipt</Th><Th>Date</Th><Th>Payment</Th><Th>Cashier</Th><Th right>Total</Th></>}>
              {d.latest_sales.map((s) => (<tr key={s.id}><Td>{s.receipt_no}</Td><Td>{fmtTime(s.created_at)}</Td><Td>{s.payment_method}</Td><Td>{s.cashier.name}</Td><Td right>{fmt(s.total)}</Td></tr>))}
            </Table>
          </Card>
        </div>);
    }}</Async>
  );
}
