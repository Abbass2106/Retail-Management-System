import { useState } from "react";
import { Card, Btn, Field, inp, Table, Th, Td, Badge, Modal } from "../components/ui";
import { Async, ErrorNote } from "../components/feedback";
import { useAsync } from "../hooks/useAsync";
import { users as api } from "../api";
import { apiError } from "../api/client";

const ROLES = ["Administrator", "Manager", "Cashier"];
const blankUser = { name: "", username: "", password: "", role: "Cashier" };
const blankFilter = { search: "", role: "", active: "all" };

export default function Users({ me }) {
  const [filter, setFilter] = useState(blankFilter);
  const [text, setText] = useState("");
  const [page, setPage] = useState(1);
  const { search, role, active } = filter;
  const list = useAsync(
    () => api.list({ page, limit: 20, active, ...(search && { search }), ...(role && { role }) }),
    [page, search, role, active]
  );

  const [f, setF] = useState(blankUser);
  const [modal, setModal] = useState(null); // { type: "name" | "password", user, value }
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState("");
  const [modalError, setModalError] = useState("");
  const [pageError, setPageError] = useState("");

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const change = (next) => { setFilter({ ...filter, ...next }); setPage(1); };
  const submitSearch = (e) => { e.preventDefault(); change({ search: text.trim() }); };
  const clear = () => { setText(""); setFilter(blankFilter); setPage(1); };
  const openModal = (type, user) => { setModalError(""); setModal({ type, user, value: type === "name" ? user.name : "" }); };

  const add = async (e) => {
    e.preventDefault(); setBusy(true); setAddError("");
    try { await api.create({ ...f, username: f.username.trim().toLowerCase() }); setF(blankUser); list.reload(); }
    catch (err) { setAddError(apiError(err)); } finally { setBusy(false); }
  };
  const patch = async (id, body) => {
    setPageError("");
    try { await api.update(id, body); list.reload(); } catch (err) { setPageError(apiError(err)); }
  };
  const saveModal = async (e) => {
    e.preventDefault(); setBusy(true); setModalError("");
    const body = modal.type === "name" ? { name: modal.value.trim() } : { password: modal.value };
    try { await api.update(modal.user.id, body); setModal(null); list.reload(); }
    catch (err) { setModalError(apiError(err)); } finally { setBusy(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="User accounts" className="lg:col-span-2">
        <form onSubmit={submitSearch} className="mb-4 flex flex-wrap items-end gap-3">
          <Field label="Search"><input className={inp} placeholder="Name or username" value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <Field label="Role">
            <select className={inp} value={role} onChange={(e) => change({ role: e.target.value })}>
              <option value="">All roles</option>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className={inp} value={active} onChange={(e) => change({ active: e.target.value })}>
              <option value="all">All</option>
              <option value="true">Active</option>
              <option value="false">Deactivated</option>
            </select>
          </Field>
          <Btn>Search</Btn>
          <Btn type="button" kind="secondary" onClick={clear}>Clear</Btn>
        </form>
        <ErrorNote message={pageError} />
        <Async s={list}>{({ data, meta }) => (
          <>
            {data.length === 0 ? <p className="text-sm text-slate-600">No users found.</p> : (
              <Table head={<><Th>Name</Th><Th>Username</Th><Th>Role</Th><Th>Status</Th><Th /></>}>
                {data.map((u) => (
                  <tr key={u.id}>
                    <Td className="font-medium text-slate-900">{u.name}</Td>
                    <Td>{u.username}</Td>
                    <Td>
                      <select aria-label={`Role for ${u.name}`} className={inp + " max-w-[10rem]"} value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })}>
                        {ROLES.map((r) => <option key={r}>{r}</option>)}
                      </select>
                    </Td>
                    <Td><Badge tone={u.is_active ? "green" : "red"}>{u.is_active ? "Active" : "Deactivated"}</Badge></Td>
                    <Td right>
                      <Btn kind="secondary" onClick={() => openModal("name", u)}>Edit name</Btn>{" "}
                      <Btn kind="secondary" onClick={() => openModal("password", u)}>Reset password</Btn>{" "}
                      <Btn kind="danger" disabled={u.id === me.id} onClick={() => patch(u.id, { is_active: !u.is_active })}>{u.is_active ? "Deactivate" : "Reactivate"}</Btn>
                    </Td>
                  </tr>
                ))}
              </Table>
            )}
            {(meta.last_page > 1 || page > 1) && (
              <div className="mt-4 flex items-center justify-end gap-3 text-sm">
                <Btn kind="secondary" disabled={page <= 1 || list.loading} onClick={() => setPage(page - 1)}>Previous</Btn>
                <span>Page {meta.page} of {meta.last_page}</span>
                <Btn kind="secondary" disabled={page >= meta.last_page || list.loading} onClick={() => setPage(page + 1)}>Next</Btn>
              </div>
            )}
          </>
        )}</Async>
      </Card>

      <Card title="Add user" className="h-fit">
        <form className="space-y-3" onSubmit={add}>
          <Field label="Full name"><input required className={inp} value={f.name} onChange={set("name")} /></Field>
          <Field label="Username"><input required className={inp} value={f.username} onChange={set("username")} /></Field>
          <Field label="Password (min 8 characters)"><input required minLength={8} type="password" className={inp} value={f.password} onChange={set("password")} /></Field>
          <Field label="Role"><select className={inp} value={f.role} onChange={set("role")}><option>Manager</option><option>Cashier</option></select></Field>
          <p className="text-xs text-slate-600">Managers handle sales, products, inventory and reports. Cashiers process sales and record payments.</p>
          <ErrorNote message={addError} />
          <Btn className="w-full" disabled={busy}>{busy ? "Saving…" : "Create account"}</Btn>
        </form>
      </Card>

      {modal && (
        <Modal title={modal.type === "name" ? `Edit name: ${modal.user.username}` : `Reset password for ${modal.user.name}`} onClose={() => setModal(null)}>
          <form onSubmit={saveModal} className="space-y-3">
            <Field label={modal.type === "name" ? "Full name" : "New password (min 8 characters)"}>
              <input required autoFocus type={modal.type === "name" ? "text" : "password"} minLength={modal.type === "name" ? undefined : 8} className={inp} value={modal.value} onChange={(e) => setModal({ ...modal, value: e.target.value })} />
            </Field>
            {modal.type === "password" && <p className="text-xs text-slate-600">They will be signed out of every device.</p>}
            <ErrorNote message={modalError} />
            <Btn className="w-full" disabled={busy}>{busy ? "Saving…" : "Save"}</Btn>
          </form>
        </Modal>
      )}
    </div>
  );
}