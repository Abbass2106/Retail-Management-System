import { useState } from "react";
import { Card, Btn, Field, inp, Table, Th, Td, Badge, Modal } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { users as api } from "../api";
import { apiError } from "../api/client";

export default function Users({ me }) {
  const list = useAsync(() => api.list(), []);
  const [f, setF] = useState({ name: "", username: "", password: "", role: "Cashier" }); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [pageError, setPageError] = useState("");
  const [reset, setReset] = useState(null); const [pw, setPw] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { await api.create({ ...f, username: f.username.trim().toLowerCase() }); setF({ name: "", username: "", password: "", role: "Cashier" }); list.reload(); }
    catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };
  const patch = async (id, body) => { setPageError(""); try { await api.update(id, body); list.reload(); } catch (err) { setPageError(apiError(err)); } };
  const doReset = async (e) => { e.preventDefault(); setBusy(true); try { await api.update(reset.id, { password: pw }); setReset(null); setPw(""); } catch (err) { setError(apiError(err)); } finally { setBusy(false); } };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="User accounts" className="lg:col-span-2">
        <ErrorNote message={pageError} />
        <Async s={list}>{(rows) => (
          <Table head={<><Th>Name</Th><Th>Username</Th><Th>Role</Th><Th>Status</Th><Th /></>}>
            {rows.map((u) => (<tr key={u.id}><Td className="font-medium text-slate-900">{u.name}</Td><Td>{u.username}</Td>
              <Td><select aria-label={`Role for ${u.name}`} className={inp + " max-w-[10rem]"} value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })}><option>Administrator</option><option>Manager</option><option>Cashier</option></select></Td>
              <Td><Badge tone={u.is_active ? "green" : "red"}>{u.is_active ? "Active" : "Deactivated"}</Badge></Td>
              <Td right><Btn kind="secondary" onClick={() => { setError(""); setReset(u); }}>Reset password</Btn> <Btn kind="danger" disabled={u.id === me.id} onClick={() => patch(u.id, { is_active: !u.is_active })}>{u.is_active ? "Deactivate" : "Reactivate"}</Btn></Td></tr>))}
          </Table>)}</Async>
      </Card>
      <Card title="Add user" className="h-fit">
        <form className="space-y-3" onSubmit={add}>
          <Field label="Full name"><input required className={inp} value={f.name} onChange={set("name")} /></Field>
          <Field label="Username"><input required className={inp} value={f.username} onChange={set("username")} /></Field>
          <Field label="Password (min 8 characters)"><input required minLength={8} type="password" className={inp} value={f.password} onChange={set("password")} /></Field>
          <Field label="Role"><select className={inp} value={f.role} onChange={set("role")}><option>Manager</option><option>Cashier</option></select></Field>
          <p className="text-xs text-slate-600">Managers handle sales, products, inventory and reports. Cashiers process sales and record payments.</p>
          <ErrorNote message={reset ? "" : error} />
          <Btn className="w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</Btn>
        </form>
      </Card>
      {reset && (
        <Modal title={`Reset password for ${reset.name}`} onClose={() => setReset(null)}>
          <form onSubmit={doReset} className="space-y-3">
            <Field label="New password (min 8 characters)"><input required autoFocus minLength={8} type="password" className={inp} value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
            <p className="text-xs text-slate-600">They will be signed out of every device.</p>
            <ErrorNote message={error} />
            <Btn className="w-full" disabled={busy}>{busy ? "Saving…" : "Set new password"}</Btn>
          </form>
        </Modal>)}
    </div>
  );
}
