import type { CustomerOrder, OrderItemSummary, PaymentMethod, PlaceOrderPayload, SavedAddress } from '../types';
import { API_ROOT } from './apiConfig';

const ORDERS_API_URL = `${API_ROOT}/orders`;
const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/;

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function placeOrder(payload: PlaceOrderPayload): Promise<CustomerOrder> {
  const response = await fetch(ORDERS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<CustomerOrder>(response);
}

export async function fetchOrders(email?: string, signal?: AbortSignal): Promise<CustomerOrder[]> {
  const url = email?.trim()
    ? `${ORDERS_API_URL}?email=${encodeURIComponent(email.trim())}`
    : ORDERS_API_URL;
  const response = await fetch(url, { signal });
  return handleResponse<CustomerOrder[]>(response);
}

export function parseOrderItems(itemsSummary: string): OrderItemSummary[] {
  try {
    const parsed: unknown = JSON.parse(itemsSummary);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is OrderItemSummary =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as OrderItemSummary).title === 'string' &&
          typeof (item as OrderItemSummary).quantity === 'number',
      );
    }
  } catch {
    return [];
  }
  return [];
}

export function validateCheckoutFields(params: {
  hasPaperback: boolean;
  activeSavedAddress: SavedAddress | null;
  fullName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  upiId: string;
}): { error?: string; upiError?: string; orderName: string; orderPhone: string; shippingAddress: string } {
  let orderName = params.fullName.trim();
  let orderPhone = params.phone.trim();
  let shippingAddress = 'Digital Delivery';

  if (params.hasPaperback) {
    if (params.activeSavedAddress) {
      orderName = params.activeSavedAddress.fullName;
      orderPhone = params.activeSavedAddress.phone;
      shippingAddress = `${params.activeSavedAddress.street}, ${params.activeSavedAddress.city} - ${params.activeSavedAddress.pinCode}`;
    } else {
      if (!orderName) return { error: 'Please enter your full name.', orderName, orderPhone, shippingAddress };
      if (!/^\d{10}$/.test(orderPhone)) return { error: 'Please enter a valid 10-digit phone number.', orderName, orderPhone, shippingAddress };
      if (!params.street.trim() || !params.city.trim() || !/^\d{6}$/.test(params.pinCode.trim())) {
        return { error: 'Please enter your street address, city, and 6-digit PIN code.', orderName, orderPhone, shippingAddress };
      }
      shippingAddress = `${params.street.trim()}, ${params.city.trim()} - ${params.pinCode.trim()}`;
    }
  } else {
    if (!orderName) return { error: 'Please enter your full name.', orderName, orderPhone, shippingAddress };
    if (!params.email.trim().includes('@')) {
      return { error: 'Please enter a valid email address for digital delivery.', orderName, orderPhone, shippingAddress };
    }
  }

  if (params.paymentMethod === 'UPI' && !UPI_REGEX.test(params.upiId.trim())) {
    const upiError = 'Enter a valid UPI ID (e.g., name@upi)';
    return { error: upiError, upiError, orderName, orderPhone, shippingAddress };
  }

  return { orderName, orderPhone, shippingAddress };
}
