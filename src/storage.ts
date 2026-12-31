import type { Account } from "./model";
export interface Data {
  version: 1;
  selected: string;
  accounts: Account[];
}
export interface Repository {
  read(): Data;
  write(data: Data): void;
  subscribe(refresh: () => void): () => void;
}
const key = "mada.fitness.v1";
export const repository: Repository = {
  read() {
    const raw = localStorage.getItem(key);
    if (!raw) return { version: 1, selected: "", accounts: [] };
    const data = JSON.parse(raw);
    if (data.version !== 1 || !Array.isArray(data.accounts))
      throw Error("Unknown storage version");
    return data;
  },
  write(data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  subscribe(refresh) {
    const receive = (e: StorageEvent) => {
      if (e.key === key || e.key === null) refresh();
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  },
};
