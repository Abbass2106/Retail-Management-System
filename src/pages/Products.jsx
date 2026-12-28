import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { Card, Btn, Badge, Field, inp, Modal, Table, Th, Td, PageControls } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { products as api } from "../api";
import { apiError } from "../api/client";
import { fmt } from "../data";
import { stockTone } from "../utils";

export default function Products() {
  const list = useAsync(() => api.list(), []);
  const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [edit, setEdit] = useState(null); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [pageError, setPageError] = useState("");
  const open = (p) => { setError(""); setEdit(p); };

  const save = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); setBusy(true); setError("");
    try { edit.id ? await api.update(edit.id, f) : await api.create(f); setEdit(null); setPage(1); list.reload(); }
    catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };
  const deactivate = async (p) => {
    if (!window.confirm(`Deactivate ${p.name}? It will be hidden from sales but its history is kept.`)) return;
    setPageError("");
    try { await api.deactivate(p.id); setPage(1); list.reload(); } catch (err) { setPageError(apiError(err)); }
  };

  return (
    <Async s={list}>{(all) => {
      const cats = [...new Set(all.map((p) => p.category))];
      const shown = all.filter((p) => (p.name + p.category).toLowerCase().includes(q.toLowerCase()));
      const pages = Math.ceil(shown.length / 5);
      const visible = shown.slice((page - 1) * 5, page * 5);
      return (
        <Card title="Product list" action={<Btn onClick={() => open({ name: "", category: cats[0] || "", price: "", cost: "", qty: 0, min: 10 })}><Plus size={15} />Add product</Btn>}>
          <ErrorNote message={pageError} />
          <div className="relative mb-4 max-w-sm"><Search size={16} className="absolute left-3 top-3 text-slate-500" /><input aria-label="Search products" className={inp + " pl-9"} placeholder="Search products" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <Table head={<><Th>Product</Th><Th>Category</Th><Th right>Selling price</Th><Th right>Cost price</Th><Th right>In stock</Th><Th right>Min</Th><Th /></>}>
            {visible.map((p) => (<tr key={p.id}><Td className="font-medium text-slate-900">{p.name}</Td><Td>{p.category}</Td><Td right>{fmt(p.price)}</Td><Td right>{fmt(p.cost)}</Td><Td right><Badge tone={stockTone(p)}>{p.qty}</Badge></Td><Td right>{p.min}</Td>
              <Td right><Btn kind="secondary" onClick={() => open(p)}>Edit</Btn> <Btn kind="danger" onClick={() => deactivate(p)}>Deactivate</Btn></Td></tr>))}
          </Table>
          <PageControls page={page} pages={pages} onPageChange={setPage} />
          {edit && (
            <Modal title={edit.id ? "Edit product" : "Add product"} onClose={() => setEdit(null)}>
              <form onSubmit={save} className="space-y-3">
                <Field label="Name"><input name="name" required className={inp} defaultValue={edit.name} /></Field>
                <Field label="Category"><input name="category" required list="cats" className={inp} defaultValue={edit.category} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Field label="Selling price (TSh)"><input name="price" type="number" min="0" required className={inp} defaultValue={edit.price} /></Field><Field label="Cost price (TSh)"><input name="cost" type="number" min="0" required className={inp} defaultValue={edit.cost} /></Field>
                  {!edit.id && <Field label="Opening quantity"><input name="qty" type="number" min="0" required className={inp} defaultValue={0} /></Field>}<Field label="Minimum stock level"><input name="min" type="number" min="0" required className={inp} defaultValue={edit.min} /></Field></div>
                {edit.id && <p className="text-xs text-slate-600">Stock quantity changes through Inventory (receive or adjust), not here.</p>}
                <ErrorNote message={error} />
                <Btn className="w-full" disabled={busy}>{busy ? "Saving…" : "Save product"}</Btn>
              </form>
            </Modal>)}
        </Card>);
    }}</Async>
  );
}
