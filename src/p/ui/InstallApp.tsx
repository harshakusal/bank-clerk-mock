import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> }
let deferred: BIPEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as BIPEvent; notify(); });
  addEventListener('appinstalled', () => { installed = true; deferred = null; notify(); });
}

/** Subtle "Install App" button; rendered only when the browser offers installation (beforeinstallprompt). */
export default function InstallApp({ className = '' }: { className?: string }) {
  const [, force] = useState(0); const [help, setHelp] = useState(false);
  useEffect(() => { const f = () => force((n) => n + 1); listeners.add(f); return () => { listeners.delete(f); }; }, []);
  if (!deferred || installed) return null;
  return (
    <span className={'install-wrap ' + className}>
      <button type="button" className="btn btn-soft btn-sm install-btn" data-install-app onClick={async () => { const d = deferred; if (!d) return; try { await d.prompt(); } catch { setHelp(true); } deferred = null; notify(); }} title="Install PrepNova on this device">
        <Download size={15} /><span className="install-lbl">Install App</span>
      </button>
      {help && <span className="tiny muted">Use your browser menu → Install app.</span>}
    </span>
  );
}
