import { useCallback, useState } from 'react';
import type { SavedAddress } from '../types';

function getStorageKey(userEmail?: string | null): string | null {
  const normalized = userEmail?.trim().toLowerCase();
  return normalized ? `bookgrid_addresses_${normalized}` : null;
}

function readStoredAddresses(storageKey: string | null): SavedAddress[] {
  if (!storageKey) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is SavedAddress =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as SavedAddress).id === 'string' &&
          typeof (item as SavedAddress).street === 'string',
      );
    }
  } catch {
    return [];
  }
  return [];
}

function writeStoredAddresses(storageKey: string | null, items: SavedAddress[]) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    /* localStorage unavailable */
  }
}

export function useSavedAddresses(userEmail?: string | null) {
  const storageKey = getStorageKey(userEmail);
  const [store, setStore] = useState<{ key: string | null; items: SavedAddress[] }>(() => ({
    key: storageKey,
    items: readStoredAddresses(storageKey),
  }));

  const addresses = store.key === storageKey ? store.items : readStoredAddresses(storageKey);

  const saveAddress = useCallback(
    (address: Omit<SavedAddress, 'id'>) => {
      if (!storageKey) return null;
      const current = readStoredAddresses(storageKey);
      const newEntry: SavedAddress = {
        ...address,
        id: `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [newEntry, ...current];
      writeStoredAddresses(storageKey, next);
      setStore({ key: storageKey, items: next });
      return newEntry;
    },
    [storageKey],
  );

  const deleteAddress = useCallback(
    (id: string) => {
      if (!storageKey) return;
      const current = readStoredAddresses(storageKey);
      const next = current.filter((item) => item.id !== id);
      writeStoredAddresses(storageKey, next);
      setStore({ key: storageKey, items: next });
    },
    [storageKey],
  );

  return { addresses, saveAddress, deleteAddress };
}
