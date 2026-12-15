import { useEffect, useState } from 'react';
import { fetchOrders, parseOrderItems } from '../api/orderApi';
import type { CustomerOrder } from '../types';
import { formatCurrency } from '../utils/format';

interface OrdersDrawerProps {
  isOpen: boolean;
  userEmail?: string;
  onClose: () => void;
}

export function OrdersDrawer({ isOpen, userEmail, onClose }: OrdersDrawerProps) {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    fetchOrders(userEmail, controller.signal)
      .then((data) => {
        setOrders(data);
        setError(null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load orders.');
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [isOpen, userEmail]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="My Orders">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-[#0F172A] shadow-2xl dark:border-white/10 dark:bg-[#0B0D14]/95 dark:text-white dark:backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-lg font-bold">My Orders</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {isLoading && orders.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-zinc-400">Loading orders...</p>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold">No orders yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Completed purchases will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => {
                const items = parseOrderItems(order.itemsSummary);
                return (
                  <li
                    key={order.id}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                          {order.orderNumber}
                        </span>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                          {new Date(order.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </div>
                      <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                        {order.paymentMethod}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs text-slate-600 dark:text-zinc-300">
                      <span className="font-semibold">Delivery:</span> {order.shippingAddress}
                    </p>

                    <ul className="mt-2.5 space-y-1 border-t border-slate-200 pt-2.5 text-xs dark:border-white/10">
                      {items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span className="truncate text-slate-700 dark:text-zinc-200">
                            {item.title} ({item.format === 'EBOOK' ? 'E-Book' : 'Paperback'}) × {item.quantity}
                          </span>
                          <span className="shrink-0 font-medium">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5 dark:border-white/10">
                      <span className="text-xs text-slate-500 dark:text-zinc-400">Total</span>
                      <span className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
