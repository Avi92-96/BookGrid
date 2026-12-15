import { useCallback, useMemo, useState } from 'react';
import type { Book, BookFormat, CartItem } from '../types';

export function getEbookPrice(book: Book): number {
  return book.ebookPrice && book.ebookPrice > 0
    ? book.ebookPrice
    : Math.round(book.price * 0.6);
}

function makeCartKey(bookId: number, format: BookFormat): string {
  return `${bookId}:${format}`;
}

export function useCart(books: Book[]) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const clampToCatalog = useCallback((catalog: Book[]) => {
    setQuantities((prev) => {
      const next: Record<string, number> = {};
      for (const book of catalog) {
        const pbKey = makeCartKey(book.id, 'paperback');
        const pbQty = prev[pbKey] ?? 0;
        if (pbQty > 0 && book.stock > 0) {
          next[pbKey] = Math.min(pbQty, book.stock);
        }
        const ebKey = makeCartKey(book.id, 'ebook');
        const ebQty = prev[ebKey] ?? 0;
        if (ebQty > 0 && book.ebookAvailable) {
          next[ebKey] = ebQty;
        }
      }
      return next;
    });
  }, []);

  const cartItems = useMemo<CartItem[]>(() => {
    const items: CartItem[] = [];
    for (const book of books) {
      const pbKey = makeCartKey(book.id, 'paperback');
      const pbQty = quantities[pbKey] ?? 0;
      if (pbQty > 0 && book.stock > 0) {
        items.push({
          key: pbKey,
          book,
          format: 'paperback',
          unitPrice: book.price,
          quantity: Math.min(pbQty, book.stock),
        });
      }
      const ebKey = makeCartKey(book.id, 'ebook');
      const ebQty = quantities[ebKey] ?? 0;
      if (ebQty > 0 && book.ebookAvailable) {
        items.push({
          key: ebKey,
          book,
          format: 'ebook',
          unitPrice: getEbookPrice(book),
          quantity: ebQty,
        });
      }
    }
    return items;
  }, [books, quantities]);

  const cartQuantities = useMemo(() => {
    const map: Record<number, number> = {};
    for (const book of books) {
      const qty = quantities[makeCartKey(book.id, 'paperback')] ?? 0;
      if (qty > 0) map[book.id] = qty;
    }
    return map;
  }, [books, quantities]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const addToCart = useCallback((book: Book, format: BookFormat = 'paperback') => {
    const key = makeCartKey(book.id, format);
    setQuantities((prev) => {
      const currentQty = prev[key] ?? 0;
      if (format === 'paperback' && currentQty >= book.stock) return prev;
      if (format === 'ebook' && !book.ebookAvailable) return prev;
      return { ...prev, [key]: currentQty + 1 };
    });
  }, []);

  const increaseQuantity = useCallback(
    (key: string) => {
      const [idStr, format] = key.split(':');
      const targetBook = books.find((item) => item.id === Number(idStr));
      if (!targetBook) return;
      setQuantities((prev) => {
        const currentQty = prev[key] ?? 0;
        if (format === 'paperback' && currentQty >= targetBook.stock) return prev;
        return { ...prev, [key]: currentQty + 1 };
      });
    },
    [books],
  );

  const decreaseQuantity = useCallback((key: string) => {
    setQuantities((prev) => {
      const currentQty = prev[key] ?? 0;
      if (currentQty <= 1) {
        const rest = { ...prev };
        delete rest[key];
        return rest;
      }
      return { ...prev, [key]: currentQty - 1 };
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setQuantities((prev) => {
      const rest = { ...prev };
      delete rest[key];
      return rest;
    });
  }, []);

  const retainOnlyKeys = useCallback((keysToKeep: Set<string>) => {
    setQuantities((prev) => {
      const next: Record<string, number> = {};
      for (const key of keysToKeep) {
        if (prev[key]) next[key] = prev[key];
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => setQuantities({}), []);

  return {
    cartQuantities,
    cartItems,
    cartCount,
    clampToCatalog,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    retainOnlyKeys,
    clearCart,
  };
}
