import { useEffect, useState, type FormEvent } from 'react';

export async function api<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = localStorage.getItem('token');
  const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '/api';
  const res = await fetch(apiUrl + '/' + path, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data as T;
}

// Loads data and refreshes it every 10 seconds.
export function useLive<T>(path: string): [T | null, () => void] {
  const [data, setData] = useState<T | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    const load = () => api<T>(path).then(d => on && setData(d)).catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => { on = false; clearInterval(t); };
  }, [path, tick]);
  return [data, () => setTick(n => n + 1)];
}

export const values = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};
export const run = (fn: () => Promise<unknown>) => fn().catch((e: Error) => alert(e.message));
