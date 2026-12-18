import { Loader2, AlertCircle } from "lucide-react";

export const Spinner = ({ label = "Loading" }) => (
  <div role="status" className="flex items-center gap-2 py-8 text-sm text-slate-600"><Loader2 size={16} className="animate-spin" />{label}…</div>
);
export const ErrorNote = ({ message, onRetry }) => message ? (
  <div role="alert" className="flex items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
    <span className="flex items-center gap-2"><AlertCircle size={15} />{message}</span>
    {onRetry && <button onClick={onRetry} className="cursor-pointer font-medium underline">Retry</button>}
  </div>) : null;
/** Renders children(data) once loaded; spinner or retryable error before that. */
export const Async = ({ s, children }) => s.data ? children(s.data) : s.error ? <ErrorNote message={s.error} onRetry={s.reload} /> : <Spinner />;
