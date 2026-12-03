import { createContext, useContext } from 'react';
import type { User, Settings, Paper } from './store';
export interface Ctx { user: User; isGuest: boolean; settings: Settings; setSettings: (s: Settings) => void; nav: (to: string) => void; toast: (m: string) => void; refresh: () => void; startPaper: (p: Paper) => void; logout: () => void; setUser: (u: User) => void; tick: number }
export const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);
export const APP_NAME = 'PrepNova';
export const APP_TAGLINE = 'AI-supported learning & mock tests for students and job seekers';
