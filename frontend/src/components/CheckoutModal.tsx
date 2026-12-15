import { useEffect, useState, type FormEvent } from 'react';
import { useSavedAddresses } from '../hooks/useSavedAddresses';
import { placeOrder, validateCheckoutFields } from '../api/orderApi';
import type { AddressLabel, CartItem, CustomerOrder, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/format';
import { CheckoutReceipt } from './CheckoutReceipt';
import { PaymentSelector } from './PaymentSelector';
import { SavedAddressSection } from './SavedAddressSection';

interface CheckoutModalProps {
  items: CartItem[];
  userName: string;
  userEmail: string;
  onClose: () => void;
  onOrderSuccess: () => Promise<void> | void;
  onViewOrders: () => void;
}

export function CheckoutModal({
  items,
  userName,
  userEmail,
  onClose,
  onOrderSuccess,
  onViewOrders,
}: CheckoutModalProps) {
  const hasPaperback = items.some((item) => item.format === 'paperback');
  const { addresses, saveAddress, deleteAddress } = useSavedAddresses(userEmail);

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    () => addresses[0]?.id ?? null,
  );
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [fullName, setFullName] = useState(userName);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(userEmail);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [saveForFuture, setSaveForFuture] = useState(true);
  const [addressLabel, setAddressLabel] = useState<AddressLabel>('Home');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [upiError, setUpiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CustomerOrder | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSubmitting, onClose]);

  const totalPrice = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const activeSavedAddress =
    !useNewAddress ? addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null : null;

  const handleDeleteSaved = (id: string) => {
    deleteAddress(id);
    if (selectedAddressId === id) {
      const next = addresses.find((a) => a.id !== id);
      setSelectedAddressId(next?.id ?? null);
    }
  };

  const handleFieldChange = (field: 'fullName' | 'phone' | 'street' | 'city' | 'pinCode', value: string) => {
    if (field === 'fullName') setFullName(value);
    if (field === 'phone') setPhone(value);
    if (field === 'street') setStreet(value);
    if (field === 'city') setCity(value);
    if (field === 'pinCode') setPinCode(value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setUpiError(null);

    const validated = validateCheckoutFields({
      hasPaperback,
      activeSavedAddress,
      fullName,
      phone,
      email,
      street,
      city,
      pinCode,
      paymentMethod,
      upiId,
    });

    if (validated.error) {
      if (validated.upiError) setUpiError(validated.upiError);
      setError(validated.error);
      return;
    }

    const { orderName, orderPhone, shippingAddress } = validated;
    const shouldSaveNewAddress = hasPaperback && !activeSavedAddress && saveForFuture;

    setIsSubmitting(true);
    try {
      const order = await placeOrder({
        customerName: orderName,
        phone: hasPaperback ? orderPhone : undefined,
        email: hasPaperback ? userEmail : email.trim(),
        shippingAddress,
        paymentMethod,
        items: items.map((item) => ({
          bookId: item.book.id,
          format: item.format === 'ebook' ? 'EBOOK' : 'PAPERBACK',
          quantity: item.quantity,
        })),
      });

      if (shouldSaveNewAddress) {
        saveAddress({
          label: addressLabel,
          fullName: orderName,
          phone: orderPhone,
          street: street.trim(),
          city: city.trim(),
          pinCode: pinCode.trim(),
        });
      }

      setConfirmedOrder(order);
      await onOrderSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={() => !isSubmitting && onClose()} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-[#0F172A] shadow-[0_0_50px_rgba(37,99,235,0.2)] dark:border-white/10 dark:bg-[#0B0F1A]/95 dark:text-white dark:backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="checkout-modal-title" className="text-lg font-bold">
              {confirmedOrder ? 'Receipt' : 'Checkout'}
            </h2>
            {!confirmedOrder && (
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {items.length} {items.length === 1 ? 'item' : 'items'} · Total {formatCurrency(totalPrice)}
              </p>
            )}
          </div>
          <button type="button" onClick={() => !isSubmitting && onClose()} aria-label="Close checkout" className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        {confirmedOrder ? (
          <CheckoutReceipt order={confirmedOrder} onClose={onClose} onViewOrders={onViewOrders} />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!hasPaperback && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                Instant Digital Delivery — No shipping address required
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            )}

            {hasPaperback ? (
              <SavedAddressSection
                addresses={addresses}
                selectedAddressId={activeSavedAddress?.id ?? null}
                useNewAddress={useNewAddress}
                fullName={fullName}
                phone={phone}
                street={street}
                city={city}
                pinCode={pinCode}
                saveForFuture={saveForFuture}
                addressLabel={addressLabel}
                onSelectAddress={setSelectedAddressId}
                onDeleteAddress={handleDeleteSaved}
                onToggleUseNew={setUseNewAddress}
                onChangeField={handleFieldChange}
                onChangeSaveForFuture={setSaveForFuture}
                onChangeAddressLabel={setAddressLabel}
              />
            ) : (
              <div className="space-y-3">
                <div>
                  <label htmlFor="checkout-ebook-name" className={labelClass}>Full Name</label>
                  <input id="checkout-ebook-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="checkout-ebook-email" className={labelClass}>Delivery Email</label>
                  <input id="checkout-ebook-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
                </div>
              </div>
            )}

            <PaymentSelector
              hasPaperback={hasPaperback}
              paymentMethod={paymentMethod}
              upiId={upiId}
              upiError={upiError}
              onChangePaymentMethod={(method) => {
                setPaymentMethod(method);
                if (method !== 'UPI') setUpiError(null);
              }}
              onChangeUpiId={(value) => {
                setUpiId(value);
                if (upiError) setUpiError(null);
              }}
            />

            <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500 disabled:opacity-60">
              {isSubmitting ? 'Placing Order...' : `Place Order · ${formatCurrency(totalPrice)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
