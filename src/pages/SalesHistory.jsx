import { useState } from "react";
import { Card, Btn, Badge, inp, Table, Th, Td, PageControls } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { sales as api } from "../api";
import { apiError } from "../api/client";
import { fmt, fmtTime } from "../data";
import { useAuth } from "../auth/AuthContext";
import Receipt from "./Receipt";

export default function SalesHistory() {
  const { user } = useAuth();
  const own = user.role === "Cashier";
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const list = useAsync(
    () => (own
      ? api.mine(50).then((data) => ({ data }))
      : api.list({ page, limit: 5, ...(search && { search }) })),
    [own, page, search]
  );

  const open = async (id) => {
    setError("");
    try { setReceipt(await api.get(id)); } catch (e) { setError(apiError(e)); }
  };
  const submit = (e) => { e.preventDefault(); setPage(1); setSearch(text.trim()); };

  return (
    <Card title={own ? "My sales" : "All sales"}>
      {!own && (
        <form onSubmit={submit} className="mb-4 flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <input aria-label="Search sales" placeholder="Search sales" className={inp} value={text} onChange={(e) => setText(e.target.value)} />
          <Btn className="sm:flex-none">Search</Btn>
        </form>
      )}
      <ErrorNote message={error} />
      <Async s={list}>{({ data, meta }) => (
        <>
          {data.length === 0 ? <p className="text-sm text-slate-600">No sales found.</p> : (
            <Table head={<><Th>Receipt</Th><Th>Date &amp; time</Th><Th>Cashier</Th><Th>Payment</Th><Th>Status</Th><Th right>Total</Th><Th /></>}>
              {(own ? data.slice((page - 1) * 5, page * 5) : data).map((s) => (
                <tr key={s.id}>
                  <Td className="font-medium text-slate-900">{s.receipt_no}</Td>
                  <Td>{fmtTime(s.created_at)}</Td>
                  <Td>{s.cashier.name}</Td>
                  <Td>{s.payment_method}</Td>
                  <Td><Badge tone={s.status === "Completed" ? "green" : "red"}>{s.status}</Badge></Td>
                  <Td right>{fmt(s.total)}</Td>
                  <Td right><Btn kind="secondary" onClick={() => open(s.id)}>Receipt</Btn></Td>
                </tr>
              ))}
            </Table>
          )}
          <PageControls page={page} pages={own ? Math.ceil(data.length / 5) : meta?.total_pages || 1} onPageChange={setPage} disabled={list.loading} />
        </>
      )}</Async>
      {receipt && <Receipt sale={receipt} onClose={() => setReceipt(null)} />}
    </Card>
  );
}