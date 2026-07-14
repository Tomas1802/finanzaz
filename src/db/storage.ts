import { get, set, del } from 'idb-keyval';
import type { AppState } from '../domain/types';

const KEY = 'finanzaz-state-v7';

export async function loadState(): Promise<AppState | undefined> {
  try {
    return await get<AppState>(KEY);
  } catch {
    return undefined;
  }
}

export async function saveState(state: AppState): Promise<void> {
  try {
    await set(KEY, state);
  } catch {
    // Persistence is best-effort; ignore quota/private-mode failures.
  }
}

export async function clearState(): Promise<void> {
  try {
    await del(KEY);
  } catch {
    // ignore
  }
}
