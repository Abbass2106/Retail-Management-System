import { useState } from "react";
import { Store } from "lucide-react";
import { Field, inp, Btn } from "../components/ui";
import { ErrorNote } from "../components/feedback";
import { useAuth } from "../auth/AuthContext";
import { apiError } from "../api/client";

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { await login(username.trim().toLowerCase(), password); } catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-teal-50 p-3 py-6 sm:p-4">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-100/60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-500 text-white shadow-lg shadow-teal-900/15"><Store size={26} /></div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Retail Management System</h1>
          <p className="mt-1 text-sm text-slate-600">Sign in with the account your administrator created</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
          <Field label="Username"><input autoFocus required className={inp} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></Field>
          <Field label="Password"><input required type="password" className={inp} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></Field>
          <ErrorNote message={error} />
          <Btn className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Btn>
          <p>mama</p>
        </form>
      </div>
    </div>
  );
}
