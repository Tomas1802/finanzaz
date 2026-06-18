import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { AppState } from '../domain/types';
import type { Action } from './actions';
import { reducer } from './reducer';
import { createSeedState } from '../domain/seed';
import { loadState, saveState } from '../db/storage';

interface Store {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, dispatch] = useReducer(
    reducer,
    null,
    () => createSeedState(),
  );

  // Load persisted state once on mount; fall back to the seed.
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadState();
      if (active && saved) dispatch({ type: 'HYDRATE', state: saved });
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist on every change once the initial load has settled.
  useEffect(() => {
    if (!ready) return;
    void saveState(state);
  }, [state, ready]);

  if (!ready) {
    return <div className="loading">Cargando…</div>;
  }

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return ctx;
}
