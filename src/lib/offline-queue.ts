export interface OfflineAction {
  id: string;
  endpoint: string;
  method: "POST" | "PATCH";
  payload: Record<string, unknown>;
  label: string;
  createdAt: string;
}

const STORAGE_KEY = "kaajsetu_offline_queue_v1";

export function readOfflineQueue(): OfflineAction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OfflineAction[]) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineAction(action: Omit<OfflineAction, "id" | "createdAt">): OfflineAction[] {
  const current = readOfflineQueue();
  const next: OfflineAction[] = [
    ...current,
    {
      ...action,
      id: `off-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    },
  ];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export async function flushOfflineQueue(): Promise<{ synced: number; remaining: OfflineAction[] }> {
  const queue = readOfflineQueue();
  if (queue.length === 0) return { synced: 0, remaining: [] };

  const remaining: OfflineAction[] = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const res = await fetch(item.endpoint, {
        method: item.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        synced += 1;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  }
  return { synced, remaining };
}
