type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();

export function subscribeStorageKey(key: string, listener: Listener) {
  const group = listeners.get(key) ?? new Set<Listener>();
  group.add(listener);
  listeners.set(key, group);
  return () => {
    group.delete(listener);
  };
}

export function getStorageRaw(key: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  return window.localStorage.getItem(key) ?? fallback;
}

export function setStorageRaw(key: string, value: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, value);
  listeners.get(key)?.forEach((listener) => listener());
}
