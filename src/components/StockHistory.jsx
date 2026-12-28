import { useState } from "react";
import { Card, Btn, Field, inp, Table, Th, Td } from "./ui";
import { Async } from "./feedback";
import { useAsync } from "../hooks/useAsync";
import { inventory as api } from "../api";
import { fmtTime, dayStr } from "../data";

const blank = { product_id: "", from: "", to: "" };

export default function StockHistory({ products }) {
  const [filter, setFilter] = useState(blank);
  const [page, setPage] = useState(1);
  const { product_id, from, to } = filter;
  const moves = useAsync(
    () => api.movements({
      page, limit: 20,
      ...(product_id && { product_id }),
      ...(from && { from }),
      ...(to && { to }),
    }),
    [page, product_id, from, to]
  );
  const change = (next) => { setFilter(next); setPage(1); };
  const set = (key) => (e) => change({ ...filter, [key]: e.target.value });

  return (
    <Card title="Stock history">
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Product">
          <select className={inp} value={product_id} onChange={set("product_id")}>
            <option value="">All products</option>
            {products.map((p) => <option key={p.product_id} value={p.product_id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="From"><input type="date" className={inp} value={from} max={to || dayStr(0)} onChange={set("from")} /></Field>
        <Field label="To"><input type="date" className={inp} value={to} min={from} max={dayStr(0)} onChange={set("to")} /></Field>
        <Btn kind="secondary" onClick={() => change(blank)}>Clear</Btn>
      </div>

      <Async s={moves}>{({ data, meta }) => (
        <>
          {data.length === 0 ? <p className="text-sm text-slate-600">No stock movements found.</p> : (
            <Table head={<><Th>Date</Th><Th>Product</Th><Th>Type</Th><Th right>Change</Th><Th>Note</Th><Th>By</Th></>}>
              {data.map((l) => (
                <tr key={l.id}>
                  <Td>{fmtTime(l.created_at)}</Td>
                  <Td>{l.product.name}</Td>
                  <Td>{l.type}</Td>
                  <Td right className={l.quantity_change < 0 ? "text-red-700" : "text-emerald-700"}>{l.quantity_change > 0 ? "+" : ""}{l.quantity_change}</Td>
                  <Td>{l.supplier_name || l.reason || "Sale"}</Td>
                  <Td>{l.user?.name}</Td>
                </tr>
              ))}
            </Table>
          )}
          {meta.last_page > 1 && (
            <div className="mt-4 flex items-center justify-end gap-3 text-sm">
              <Btn kind="secondary" disabled={page <= 1 || moves.loading} onClick={() => setPage(page - 1)}>Previous</Btn>
              <span>Page {meta.page} of {meta.last_page}</span>
              <Btn kind="secondary" disabled={page >= meta.last_page || moves.loading} onClick={() => setPage(page + 1)}>Next</Btn>
            </div>
          )}
        </>
      )}</Async>
    </Card>
  );
}