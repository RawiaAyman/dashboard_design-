import { createContext, useCallback, useContext, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from 'react';

function createStore() {
  const values = new Map<string, unknown>();
  const listeners = new Set<() => void>();
  return {
    get: <T,>(key: string, fallback: T) => (values.has(key) ? (values.get(key) as T) : fallback),
    set(key: string, value: unknown) {
      values.set(key, value);
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

const Store = createContext(createStore());

export function SessionStateProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStore);
  return <Store.Provider value={store}>{children}</Store.Provider>;
}

/**
 * View state (filters, pages, expanded rows) that survives route changes and is
 * shared by every component using the same key.
 */
export function useSessionState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const store = useContext(Store);
  const [fallback] = useState(() => initial);
  const value = useSyncExternalStore(store.subscribe, () => store.get(key, fallback));
  const update = useCallback<Dispatch<SetStateAction<T>>>(
    (next) => store.set(key, typeof next === 'function' ? (next as (p: T) => T)(store.get(key, fallback)) : next),
    [store, key, fallback],
  );
  return [value, update];
}
