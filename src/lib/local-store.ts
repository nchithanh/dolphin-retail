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
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function setStorageRaw(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    const message =
      error instanceof Error && error.name === "QuotaExceededError"
        ? "Bộ nhớ trình duyệt đã đầy. Hãy xóa bớt dữ liệu đã lưu trên thiết bị rồi thử lại."
        : "Không lưu được dữ liệu trên trình duyệt này. Bạn vẫn có thể xem catalog, hoặc gọi hotline để được hỗ trợ.";
    throw new Error(message);
  }
  listeners.get(key)?.forEach((listener) => listener());
}

export function removeStorageKey(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    return;
  }
  listeners.get(key)?.forEach((listener) => listener());
}
