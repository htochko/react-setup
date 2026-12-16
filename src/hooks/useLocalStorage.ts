// src/hooks/useLocalStorage.ts
import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';

function readStorageValue<T>(key: string, initialValue: T): T {
  // Fall back to initialValue when storage is unavailable or contains malformed JSON
  if (typeof window === 'undefined') {
    return initialValue;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return initialValue;
    }

    return JSON.parse(raw) as T;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => readStorageValue(key, initialValue));

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;

        try {
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(key, JSON.stringify(nextValue));
          }
        } catch {
          // Ignore storage write errors to avoid crashing or polluting console
        }

        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue];
}
