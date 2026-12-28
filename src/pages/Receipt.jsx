import { Store, Printer } from "lucide-react";
import { Modal, Btn } from "../components/ui";
import { fmt, fmtTime } from "../data";

/** `sale` is the exact object returned by POST /sales (or GET /sales/:id). */
export default function Receipt({ sale, onClose }) {
  return (
    <Modal title="Receipt" onClose={onClose}>
      <div className="text-center"><Store className="mx-auto text-teal-700" /><p className="mt-1 font-semibold">Retail Management System</p><p className="text-xs text-slate-600">{sale.receipt_no} · {fmtTime(sale.created_at)}</p></div>
      <ul className="my-4 divide-y divide-dashed divide-slate-200 border-y border-dashed border-slate-300">{sale.items.map((i) => (
        <li key={i.product_id} className="flex min-w-0 justify-between gap-3 py-2 text-sm"><span className="min-w-0 break-words">{i.quantity} × {i.product_name}<span className="block text-xs text-slate-600">{fmt(i.unit_price - i.discount_per_unit)} each{i.discount_per_unit > 0 && ` (${fmt(i.discount_per_unit)} discount)`}</span></span><span className="shrink-0">{fmt(i.line_total)}</span></li>
      ))}</ul>
      {(sale.item_discount + sale.sale_discount) > 0 && <>
        <div className="mb-1 flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>{fmt(sale.subtotal)}</span></div>
        <div className="mb-2 flex justify-between text-sm text-emerald-700"><span>Discounts</span><span>−{fmt(sale.item_discount + sale.sale_discount)}</span></div></>}
      <div className="flex justify-between font-semibold"><span>Total</span><span>{fmt(sale.total)}</span></div>
      <p className="mt-1 flex justify-between text-sm text-slate-600"><span>Paid with</span><span>{sale.payment.method}</span></p>
      {sale.payment.reference && <p className="flex justify-between text-sm text-slate-600"><span>Reference</span><span>{sale.payment.reference}</span></p>}
      <p className="flex justify-between text-sm text-slate-600"><span>Served by</span><span>{sale.cashier.name}</span></p>
      <div className="mt-5 flex gap-2"><Btn kind="secondary" className="flex-1" onClick={() => window.print()}><Printer size={15} />Print</Btn><Btn className="flex-1" onClick={onClose}>Done</Btn></div>
    </Modal>
  );
}
