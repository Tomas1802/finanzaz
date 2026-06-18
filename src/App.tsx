import { useState } from 'react';
import { useStore } from './state/store';
import { Dashboard } from './components/Dashboard';
import { WeeklyView } from './components/WeeklyView';
import { SettingsView } from './components/SettingsView';

type Tab = 'inicio' | 'semanas' | 'ajustes';

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'inicio', icon: '🏠', label: 'Inicio' },
  { id: 'semanas', icon: '📅', label: 'Semanas' },
  { id: 'ajustes', icon: '⚙️', label: 'Ajustes' },
];

export default function App() {
  const { state } = useStore();
  const [tab, setTab] = useState<Tab>('inicio');

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <p className="app-kicker">Finanzas de</p>
          <h1>{state.meta.ownerName}</h1>
        </div>
        <span className="badge">CAD</span>
      </header>

      <main className="app-main">
        {tab === 'inicio' && <Dashboard />}
        {tab === 'semanas' && <WeeklyView />}
        {tab === 'ajustes' && <SettingsView />}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setTab(t.id)}
          >
            <span className="tab-icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
