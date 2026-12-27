import { MapPin } from 'lucide-react';
import { STATES, ALL_INDIA, useStateChoice } from '../states';

/** "Your state" selector. Saved in localStorage and shared by the catalog, dashboard and landing explorer. */
export default function StatePicker({ variant = 'app' }: { variant?: 'app' | 'landing' }) {
  const [state, setState] = useStateChoice();
  const chosen = !!state && state !== ALL_INDIA;
  const states = STATES.filter((s) => !s.ut); const uts = STATES.filter((s) => s.ut);
  return (
    <div className={'state-pick state-pick-' + variant + (chosen ? ' chosen' : '')} data-state-picker>
      <label className="state-pick-label" htmlFor={'state-pick-' + variant}><MapPin size={16} aria-hidden="true" /><span>Your state</span></label>
      <select id={'state-pick-' + variant} className="select state-pick-select" value={state || ''} onChange={(e) => setState(e.target.value)} aria-label="Choose your state">
        {!state && <option value="">Choose your state</option>}
        <option value={ALL_INDIA}>All India (every exam)</option>
        <optgroup label="States">{states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
        <optgroup label="Union Territories">{uts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
      </select>
      <span className="state-pick-hint tiny muted">{chosen ? 'Showing your state\'s exams first, then national exams. Change it any time.' : 'Pick your state to see its exams first, followed by national exams.'}</span>
    </div>
  );
}
