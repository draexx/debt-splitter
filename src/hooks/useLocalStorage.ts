import { useEffect, useState } from 'react';

interface LocalStorageOptions<T> {
  initialOverride?: T;
  isValid?: (value: unknown) => value is T;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: LocalStorageOptions<T> = {},
) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (options.initialOverride !== undefined) {
      return options.initialOverride;
    }

    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed: unknown = JSON.parse(item);
      return !options.isValid || options.isValid(parsed) ? (parsed as T) : initialValue;
    } catch (error) {
      console.error(`No se pudo leer "${key}" de localStorage.`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`No se pudo guardar "${key}" en localStorage.`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
