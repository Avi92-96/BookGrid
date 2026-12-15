import type { PaymentMethod } from '../types';

interface PaymentSelectorProps {
  hasPaperback: boolean;
  paymentMethod: PaymentMethod;
  upiId: string;
  upiError?: string | null;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onChangeUpiId: (value: string) => void;
}

export function PaymentSelector({
  hasPaperback,
  paymentMethod,
  upiId,
  upiError,
  onChangePaymentMethod,
  onChangeUpiId,
}: PaymentSelectorProps) {
  const options: ReadonlyArray<{ id: PaymentMethod; label: string; disabled: boolean }> = [
    { id: 'UPI', label: 'UPI', disabled: false },
    { id: 'CARD', label: 'Credit / Debit Card', disabled: false },
    { id: 'COD', label: 'Cash on Delivery', disabled: !hasPaperback },
  ];

  return (
    <div>
      <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
        Payment Method
      </span>
      <div className="mt-1.5 grid grid-cols-3 gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={opt.disabled}
            onClick={() => onChangePaymentMethod(opt.id)}
            className={`rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
              paymentMethod === opt.id
                ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-500/60 dark:bg-blue-500/15 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/5'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {paymentMethod === 'UPI' && (
        <div className="mt-2.5">
          <label
            htmlFor="checkout-upi-id"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400"
          >
            UPI ID
          </label>
          <input
            id="checkout-upi-id"
            type="text"
            required
            value={upiId}
            onChange={(e) => onChangeUpiId(e.target.value)}
            placeholder="rahul@okicici"
            className={`mt-1 w-full rounded-lg border bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 dark:bg-white/[0.04] dark:text-white ${
              upiError
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/25 dark:border-rose-500/60'
                : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/25 dark:border-white/10'
            }`}
          />
          {upiError && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {upiError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
