import type { AddressLabel, SavedAddress } from '../types';

interface SavedAddressSectionProps {
  addresses: SavedAddress[];
  selectedAddressId: string | null;
  useNewAddress: boolean;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  pinCode: string;
  saveForFuture: boolean;
  addressLabel: AddressLabel;
  onSelectAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  onToggleUseNew: (useNew: boolean) => void;
  onChangeField: (field: 'fullName' | 'phone' | 'street' | 'city' | 'pinCode', value: string) => void;
  onChangeSaveForFuture: (value: boolean) => void;
  onChangeAddressLabel: (label: AddressLabel) => void;
}

const LABELS: AddressLabel[] = ['Home', 'Work', 'Other'];

export function SavedAddressSection({
  addresses,
  selectedAddressId,
  useNewAddress,
  fullName,
  phone,
  street,
  city,
  pinCode,
  saveForFuture,
  addressLabel,
  onSelectAddress,
  onDeleteAddress,
  onToggleUseNew,
  onChangeField,
  onChangeSaveForFuture,
  onChangeAddressLabel,
}: SavedAddressSectionProps) {
  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400';

  const showNewForm = addresses.length === 0 || useNewAddress;

  return (
    <div className="space-y-3">
      {addresses.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className={labelClass}>Saved Addresses</span>
            <button
              type="button"
              onClick={() => onToggleUseNew(!useNewAddress)}
              className="text-xs font-semibold text-blue-600 transition hover:text-blue-500 dark:text-blue-400"
            >
              {useNewAddress ? 'Choose saved address' : '+ Use a different address'}
            </button>
          </div>

          {!useNewAddress && (
            <div className="space-y-2">
              {addresses.map((addr) => {
                const selected = addr.id === selectedAddressId;
                return (
                  <div
                    key={addr.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectAddress(addr.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAddress(addr.id);
                      }
                    }}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-blue-500 bg-blue-50/70 dark:border-blue-500/60 dark:bg-blue-500/15'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:bg-white/10 dark:text-blue-300">
                          {addr.label}
                        </span>
                        <span className="font-bold text-[#0F172A] dark:text-white">{addr.fullName}</span>
                        <span className="text-slate-500 dark:text-zinc-400">{addr.phone}</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-zinc-300">
                        {addr.street}, {addr.city} - {addr.pinCode}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteAddress(addr.id);
                      }}
                      aria-label={`Remove ${addr.label} address`}
                      title="Remove address"
                      className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showNewForm && (
        <div className="space-y-3">
          <div>
            <label htmlFor="checkout-name" className={labelClass}>Full Name</label>
            <input id="checkout-name" type="text" required value={fullName} onChange={(e) => onChangeField('fullName', e.target.value)} placeholder="Rohan Mehta" className={inputClass} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-phone" className={labelClass}>Phone (10 digits)</label>
              <input id="checkout-phone" type="tel" required maxLength={10} value={phone} onChange={(e) => onChangeField('phone', e.target.value.replace(/\D/g, ''))} placeholder="9876543210" className={inputClass} />
            </div>
            <div>
              <label htmlFor="checkout-pin" className={labelClass}>PIN Code (6 digits)</label>
              <input id="checkout-pin" type="text" inputMode="numeric" required maxLength={6} value={pinCode} onChange={(e) => onChangeField('pinCode', e.target.value.replace(/\D/g, ''))} placeholder="560001" className={inputClass} />
            </div>
          </div>

          <div>
            <label htmlFor="checkout-street" className={labelClass}>Street Address</label>
            <input id="checkout-street" type="text" required value={street} onChange={(e) => onChangeField('street', e.target.value)} placeholder="42 MG Road, Indiranagar" className={inputClass} />
          </div>

          <div>
            <label htmlFor="checkout-city" className={labelClass}>City</label>
            <input id="checkout-city" type="text" required value={city} onChange={(e) => onChangeField('city', e.target.value)} placeholder="Bengaluru" className={inputClass} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={saveForFuture}
                onChange={(e) => onChangeSaveForFuture(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-600 dark:border-white/20 dark:bg-white/5"
              />
              Save this address for future orders
            </label>

            {saveForFuture && (
              <div className="flex items-center gap-1">
                {LABELS.map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => onChangeAddressLabel(lbl)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      addressLabel === lbl
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
