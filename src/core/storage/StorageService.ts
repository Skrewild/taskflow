export interface StorageService {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

export function createLocalStorage(prefix = 'taskflow:'): StorageService {
  return {
    get<T>(key: string) {
      try {
        const raw = localStorage.getItem(prefix + key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    },
    set(key, value) {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    },
    remove(key) {
      localStorage.removeItem(prefix + key);
    },
  };
}

export function createMemoryStorage(): StorageService {
  const map = new Map<string, string>();
  return {
    get: <T,>(key: string) => (map.has(key) ? (JSON.parse(map.get(key)!) as T) : null),
    set: (key, value) => void map.set(key, JSON.stringify(value)),
    remove: (key) => void map.delete(key),
  };
}
