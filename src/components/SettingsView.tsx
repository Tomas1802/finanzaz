import { useRef, useState } from 'react';
import { useStore } from '../state/store';
import { money, parseAmount } from '../domain/money';
import { totalBalance, plannedTotal } from '../domain/calculations';
import { createSeedState } from '../domain/seed';
import type { AppState } from '../domain/types';
import { Modal } from './Modal';
import { ReconcileForm } from './forms';

export function SettingsView() {
  const { state, dispatch } = useStore();
  const [reconciling, setReconciling] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finanzaz-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        const meta = parsed?.meta;
        const validMeta =
          meta &&
          typeof meta.openingBalance === 'number' &&
          Number.isFinite(meta.openingBalance) &&
          typeof meta.startDate === 'string' &&
          typeof meta.cycleWeeks === 'number' &&
          meta.cycleWeeks >= 1;
        if (
          !validMeta ||
          !Array.isArray(parsed.categories) ||
          !Array.isArray(parsed.goals) ||
          !Array.isArray(parsed.transactions)
        ) {
          throw new Error('formato');
        }
        if (confirm('Esto reemplazará tus datos actuales. ¿Continuar?')) {
          dispatch({ type: 'RESET', state: parsed });
        }
      } catch {
        alert('El archivo no es un respaldo válido de Finanzaz.');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="settings">
      <section className="panel">
        <h3 className="section-title">Datos generales</h3>
        <label className="field">
          <span>Nombre</span>
          <input
            type="text"
            value={state.meta.ownerName}
            onChange={(e) => dispatch({ type: 'UPDATE_META', changes: { ownerName: e.target.value } })}
          />
        </label>
        <label className="field">
          <span>Saldo inicial (CAD)</span>
          <input
            type="number"
            step="0.01"
            value={state.meta.openingBalance}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_META', changes: { openingBalance: parseAmount(e.target.value) || 0 } })
            }
          />
        </label>
        <label className="field">
          <span>Inicio de la Semana 0</span>
          <input
            type="date"
            value={state.meta.startDate}
            onChange={(e) => dispatch({ type: 'UPDATE_META', changes: { startDate: e.target.value } })}
          />
        </label>
        <label className="field">
          <span>Semanas por ciclo</span>
          <input
            type="number"
            min="1"
            max="12"
            value={state.meta.cycleWeeks}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_META', changes: { cycleWeeks: Math.max(1, Number(e.target.value) || 1) } })
            }
          />
        </label>
      </section>

      <section className="panel">
        <h3 className="section-title">Saldo del banco</h3>
        <p className="tip">La app calcula <strong>{money(totalBalance(state))}</strong>.</p>
        <button className="btn-secondary" onClick={() => setReconciling(true)}>
          Ajustar al saldo real
        </button>
      </section>

      <section className="panel">
        <h3 className="section-title">Plan de sobres</h3>
        <p className="tip">Cuánto reservar por categoría en cada ciclo.</p>
        {state.categories.map((c) => (
          <label className="field row" key={c.id}>
            <span>{c.icon} {c.name}{c.locked ? ' 🔒' : ''}</span>
            <input
              type="number"
              step="1"
              value={c.planned}
              disabled={c.locked}
              onChange={(e) =>
                dispatch({ type: 'SET_PLANNED', categoryId: c.id, planned: parseAmount(e.target.value) || 0 })
              }
            />
          </label>
        ))}
        <div className="field row total-row">
          <span>Total a reservar</span>
          <strong>{money(plannedTotal(state))}</strong>
        </div>
      </section>

      <section className="panel">
        <h3 className="section-title">Copia de seguridad</h3>
        <p className="tip">Tus datos viven solo en este dispositivo. Guarda un respaldo de vez en cuando.</p>
        <div className="btn-row">
          <button className="btn-secondary" onClick={exportData}>Descargar respaldo</button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>Restaurar respaldo</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importData(file);
              e.target.value = '';
            }}
          />
        </div>
      </section>

      <section className="panel danger">
        <h3 className="section-title">Reiniciar</h3>
        <p className="tip">Borra todo y vuelve al plan inicial (2895).</p>
        <button
          className="btn-danger"
          onClick={() => {
            if (confirm('¿Borrar todos los movimientos y empezar de cero?')) {
              dispatch({ type: 'RESET', state: createSeedState() });
            }
          }}
        >
          Reiniciar app
        </button>
      </section>

      {reconciling && (
        <Modal title="Ajustar saldo" onClose={() => setReconciling(false)}>
          <ReconcileForm onDone={() => setReconciling(false)} />
        </Modal>
      )}
    </div>
  );
}
