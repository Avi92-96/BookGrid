import { parseOrderItems } from '../api/orderApi';
import type { CustomerOrder } from '../types';
import { formatCurrency } from '../utils/format';

interface CheckoutReceiptProps {
  order: CustomerOrder;
  onClose: () => void;
  onViewOrders: () => void;
}

export function CheckoutReceipt({
  order,
  onClose,
  onViewOrders,
}: CheckoutReceiptProps) {
  const items = parseOrderItems(order.itemsSummary);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            ✓
          </span>
          <div>
            <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Order Confirmed
            </h3>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Order ID: <span className="font-mono font-bold">{order.orderNumber}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-zinc-400">Customer</span>
          <span className="font-semibold text-right">{order.customerName}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-zinc-400">Delivery</span>
          <span className="max-w-60 text-right font-medium">{order.shippingAddress}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500 dark:text-zinc-400">Payment</span>
          <span className="font-semibold">{order.paymentMethod}</span>
        </div>
      </div>

      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 px-4 dark:divide-white/10 dark:border-white/10">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center justify-between gap-3 py-2.5 text-xs">
            <div className="min-w-0">
              <p className="truncate font-semibold">{item.title}</p>
              <p className="text-slate-500 dark:text-zinc-400">
                {item.format === 'EBOOK' ? 'E-Book' : 'Paperback'} × {item.quantity}
              </p>
            </div>
            <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-white/10">
        <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">Total Paid</span>
        <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
          {formatCurrency(order.totalAmount)}
        </span>
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onViewOrders}
          className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          View My Orders
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
