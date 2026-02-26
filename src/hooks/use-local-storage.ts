'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Generic hook that syncs state with localStorage.
 * SSR-safe: returns initialValue during server rendering.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Hydrate from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        setStoredValue(JSON.parse(item) as T);
      }
    } catch {
      console.warn(`Failed to read localStorage key "${key}"`);
    }
  }, [key]);

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const newValue = value instanceof Function ? value(prev) : value;

        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(newValue));
          } catch {
            console.warn(`Failed to write localStorage key "${key}"`);
          }
        }

        return newValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
