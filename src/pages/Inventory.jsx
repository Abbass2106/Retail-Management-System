import { useState } from "react";
import { Card, Btn, Field, inp, Table, Th, Td, Badge, PageControls } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { inventory as api } from "../api";
import { apiError } from "../api/client";
import { SUPPLIERS, fmt, fmtTime, statusTone } from "../data";
import StockHistory from "../components/StockHistory";

const blank = { type: "Stock received", id: "", qty: "", supplier: SUPPLIERS[0], reason: "", unitCost: "" };

export default function Inventory() {
  const stock = useAsync(() => api.list(), []);
  const [stockPage, setStockPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState(blank); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const adj = form.type === "Adjustment";

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { adj ? await api.adjust(form) : await api.receive(form); setForm({ ...blank, type: form.type }); setStockPage(1); stock.reload(); setVersion((v) => v + 1); }
    catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-3">
      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card title="Stock levels">
          <Async s={stock}>{(rows) => {
            const pages = Math.ceil(rows.length / 5);
            const visible = rows.slice((stockPage - 1) * 5, stockPage * 5);
            return <>
              <Table head={<><Th>Product</Th><Th right>Quantity</Th><Th right>Minimum</Th><Th right>Value at cost</Th><Th>Status</Th></>}>
                {visible.map((p) => (<tr key={p.product_id}><Td className="font-medium text-slate-900">{p.name}</Td><Td right>{p.quantity}</Td><Td right>{p.min_stock_level}</Td><Td right>{fmt(p.stock_value)}</Td><Td><Badge tone={statusTone[p.status]}>{p.status}</Badge></Td></tr>))}
              </Table>
              <PageControls page={stockPage} pages={pages} onPageChange={setStockPage} />
            </>;
          }}</Async>
        </Card>
        <StockHistory key={version} products={stock.data || []} />
      </div>
      <Card title="Record stock movement" className="h-fit w-full min-w-0">
        <form onSubmit={submit} className="w-full min-w-0 space-y-3">
          <Field label="Movement type"><select className={inp} value={form.type} onChange={set("type")}><option>Stock received</option><option>Adjustment</option></select></Field>
          <Field label="Product"><select required className={inp} value={form.id} onChange={set("id")}><option value="">Select a product</option>{(stock.data || []).map((p) => <option key={p.product_id} value={p.product_id}>{p.name}</option>)}</select></Field>
          <Field label={adj ? "Quantity change (use - to reduce)" : "Quantity received"}><input required type="number" min={adj ? undefined : 1} className={inp} value={form.qty} onChange={set("qty")} /></Field>
          {adj ? <Field label="Reason"><input required className={inp} value={form.reason} onChange={set("reason")} placeholder="e.g. Damaged goods" /></Field> : <>
            <Field label="Supplier"><select className={inp} value={form.supplier} onChange={set("supplier")}>{SUPPLIERS.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Unit cost (TSh, optional)"><input type="number" min="0" className={inp} value={form.unitCost} onChange={set("unitCost")} /></Field>
            <p className="text-xs text-slate-600">With a unit cost, the product's cost price becomes the weighted average.</p></>}
          <ErrorNote message={error} />
          <Btn className="w-full" disabled={busy}>{busy ? "Saving…" : "Save movement"}</Btn>
        </form>
      </Card>
    </div>
  );
}
