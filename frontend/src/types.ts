export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  price: number;
  stock: number;
  coverImageUrl?: string | null;
  pageCount?: number | null;
  description?: string | null;
  ebookAvailable?: boolean | null;
  ebookPrice?: number | null;
}

export type NewBook = Omit<Book, 'id'>;

export type BookFormat = 'paperback' | 'ebook';

export interface CartItem {
  key: string;
  book: Book;
  format: BookFormat;
  unitPrice: number;
  quantity: number;
}

export interface Review {
  id: number;
  bookId: number;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface NewReview {
  reviewerName: string;
  rating: number;
  comment: string;
}

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';

export type AddressLabel = 'Home' | 'Work' | 'Other';

export interface SavedAddress {
  id: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  pinCode: string;
}

export interface OrderItemSummary {
  title: string;
  format: 'PAPERBACK' | 'EBOOK';
  quantity: number;
  price: number;
}

export interface PlaceOrderPayload {
  customerName: string;
  phone?: string;
  email?: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    bookId: number;
    format: 'PAPERBACK' | 'EBOOK';
    quantity: number;
  }>;
}

export interface CustomerOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  phone?: string | null;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  itemsSummary: string;
  totalAmount: number;
  createdAt: string;
}
