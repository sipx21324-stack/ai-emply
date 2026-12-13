'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { bi, type Lang, type Text } from '@/lib/catalog';
import { apply, permitted, seed, type Action, type Workspace } from '@/lib/workspace';

export type Popup = {
  kind:
    | 'login'
    | 'register'
    | 'profile'
    | 'preview'
    | 'hire'
    | 'assign'
    | 'connect'
    | 'contact'
    | 'decision'
    | 'result'
    | 'plans'
    | 'voice-test'
    | 'notice';
  person?: number;
  dept?: number;
  uid?: string;
  id?: string;
  contact?: string;
  title?: Text;
  plan?: number;
  choice?: 'approve' | 'reject' | 'complete' | 'escalate';
  back?: boolean;
};
type Platform = {
  lang: Lang;
  fa: boolean;
  switchLang: () => void;
  t: (en: string, fa: string) => string;
  l: (text: Text) => string;
  n: (number: number, decimals?: number) => string;
  date: (stamp: number, format?: 'long' | 'short' | 'time' | 'full') => string;
  path: string[];
  go: (path: string) => void;
  section: (id: string) => void;
  ready: boolean;
  modal: Popup | null;
  open: (value: Popup | null) => void;
  notify: (message: Text, error?: boolean) => void;
  w: Workspace;
  send: (action: Action, success?: Text | null) => boolean;
  can: (action: Action['type']) => boolean;
  identity: string | null;
  limited: boolean;
  refresh: () => Promise<void>;
  signIn: (account: string, workspace: Workspace, limited?: boolean) => void;
  logout: () => Promise<void>;
};
const Context = createContext<Platform | null>(null);
export function usePlatform() {
  const ctx = useContext(Context);
  if (!ctx) throw Error('Platform required');
  return ctx;
}
export const apiHeaders = { 'Content-Type': 'application/json', 'X-Workspace': '1' };
const localKey = 'ai-employee.demo.v1';
const readPath = () => window.location.hash.slice(1).replace(/^\//, '') || 'home';
const pages = [
  'home',
  'overview',
  'team',
  'marketplace',
  'departments',
  'tasks',
  'performance',
  'reports',
  'integrations',
  'voice',
  'settings',
  'employee',
  'crm',
];
export function PlatformProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('fa');
  const [path, setPath] = useState(['home']);
  const [ready, setReady] = useState(false);
  const [modal, open] = useState<Popup | null>(null);
  const [w, setW] = useState<Workspace>(() => seed());
  const data = useRef(w);
  const [identity, setIdentity] = useState<string | null>(null);
  const [limited, setLimited] = useState(false);
  const queue = useRef(Promise.resolve());
  const [toast, setToast] = useState<{ message: Text; error: boolean } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notify = useCallback((message: Text, error = false) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setToast({ message, error });
    closeTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  const signIn = useCallback((account: string | null, workspace: Workspace, restricted = false) => {
    setIdentity(account);
    setLimited(restricted);
    data.current = workspace;
    setW(workspace);
  }, []);
  const guest = useCallback(() => {
    let saved: Workspace | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(localKey) || 'null');
    } catch {}
    const workspace = saved?.team && saved?.voice ? saved : seed(Date.now());
    signIn(null, workspace);
  }, [signIn]);
  useEffect(() => {
    let mounted = true;
    function update() {
      const tokens = readPath().split('/');
      setPath(pages.includes(tokens[0]) ? tokens : ['home']);
      open(null);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    window.addEventListener('hashchange', update);
    queueMicrotask(() => {
      if (!mounted) return;
      try {
        if (localStorage.getItem('ai-employee.language') === 'en') setLang('en');
      } catch {}
      update();
      guest();
    });
    fetch('/api/workspace', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((response) => {
        if (mounted && response?.identity) signIn(response.identity, response.workspace, response.limited);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
      window.removeEventListener('hashchange', update);
    };
  }, [guest, signIn]);
  // Re-read the server snapshot when two people are supervising the same demo.
  const refresh = useCallback(async () => {
    if (!identity) return;
    const pending = queue.current;
    await pending;
    try {
      const res = await fetch('/api/workspace', { cache: 'no-store' });
      if (!res.ok) return;
      const result = await res.json();
      if (pending !== queue.current) return;
      if (result.identity) {
        signIn(result.identity, result.workspace, result.limited);
      } else {
        guest();
        open(null);
        window.location.hash = 'home';
        notify(
          bi(
            'Session ended. Sign in to access a workspace.',
            'نشست پایان یافت. برای دسترسی به فضای کاری وارد شوید.',
          ),
          true,
        );
      }
    } catch {
      /* Keep the loaded workspace on a temporary network interruption. */
    }
  }, [identity, signIn, guest, notify]);
  useEffect(() => {
    if (!identity) return;
    const sync = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener('focus', sync);
    const timer = window.setInterval(sync, 30000);
    return () => {
      window.removeEventListener('focus', sync);
      window.clearInterval(timer);
    };
  }, [identity, refresh]);
  const fa = lang === 'fa';
  const t = (en: string, faText: string) => (fa ? faText : en);
  const l = (text: Text) => text?.[lang] ?? '';
  const locale = fa ? 'fa-IR' : 'en-US';
  const n = (num: number, decimals = 0) => num.toLocaleString(locale, { maximumFractionDigits: decimals });
  const date = (stamp: number, format: 'long' | 'short' | 'time' | 'full' = 'long') =>
    new Intl.DateTimeFormat(
      locale,
      format === 'time'
        ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
        : {
            month: format === 'short' ? 'short' : 'long',
            day: 'numeric',
            ...(format === 'full' ? { weekday: 'long' } : {}),
            ...(format !== 'short' ? { year: 'numeric' } : {}),
          },
    ).format(stamp);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = fa ? 'rtl' : 'ltr';
    document.title = fa
      ? 'AI Employee — استخدام کارمند هوش مصنوعی'
      : 'AI Employee — Build your digital workforce';
  }, [lang, fa]);
  const switchLang = () => {
    const nextLang = fa ? 'en' : 'fa';
    setLang(nextLang);
    try {
      localStorage.setItem('ai-employee.language', nextLang);
    } catch {}
  };
  const go = (destination: string) => {
    open(null);
    const hash = destination || 'home';
    if (readPath() !== hash) window.location.hash = hash;
    else {
      setPath(hash.split('/'));
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };
  const section = (id: string) => {
    const to = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (path[0] !== 'home') {
      go('home');
      setTimeout(to, 180);
    } else to();
  };
  const can = (action: Action['type']) => permitted(w.role, action) && !(limited && action === 'role');
  const send = (action: Action, success: Text | null = bi('Changes saved', 'تغییرات ذخیره شد')) => {
    if (!can(action.type)) {
      notify(bi('Your role does not allow this action.', 'نقش شما اجازه این کار را ندارد.'), true);
      return false;
    }
    try {
      const next = apply(data.current, action, Date.now());
      data.current = next;
      setW(next);
      if (!identity) {
        try {
          localStorage.setItem(localKey, JSON.stringify(next));
        } catch {
          notify(
            bi(
              'Browser storage unavailable. This change lasts until you reload.',
              'ذخیره مرورگر در دسترس نیست. این تغییر فقط تا بارگذاری مجدد باقی می‌ماند.',
            ),
            true,
          );
          return true;
        }
      } else
        queue.current = queue.current
          .then(async () => {
            const res = await fetch('/api/workspace', {
              method: 'PATCH',
              headers: apiHeaders,
              body: JSON.stringify(action),
              keepalive: true,
            });
            if (!res.ok) {
              if (res.status === 401) {
                guest();
                go('home');
              }
              throw Error('sync');
            }
          })
          .catch(() => {
            notify(
              bi(
                'Could not sync this change. Reload to check your saved data.',
                'تغییر همگام نشد. برای دیدن اطلاعات ذخیره‌شده صفحه را تازه کنید.',
              ),
              true,
            );
          });
      if (success) notify(success);
      return true;
    } catch {
      notify(
        bi(
          'Check the fields, employee status and access permissions.',
          'اطلاعات، وضعیت کارمند و مجوزهای دسترسی را بررسی کنید.',
        ),
        true,
      );
      return false;
    }
  };
  const logout = async () => {
    await queue.current;
    try {
      const res = await fetch('/api/workspace', { method: 'DELETE', headers: apiHeaders });
      if (!res.ok) throw Error('logout');
      guest();
      go('home');
    } catch {
      notify(bi('Unable to sign out. Please retry.', 'خروج ممکن نشد. دوباره تلاش کنید.'), true);
    }
  };
  return (
    <Context.Provider
      value={{
        lang,
        fa,
        switchLang,
        t,
        l,
        n,
        date,
        path,
        go,
        section,
        ready,
        modal,
        open,
        notify,
        w,
        send,
        can,
        identity,
        limited,
        refresh,
        signIn,
        logout,
      }}
    >
      {children}
      {toast && !modal && (
        <div role="status" className={'toast ' + (toast.error ? 'error' : '')}>
          {toast.error ? <AlertCircle /> : <CheckCircle2 />}
          {l(toast.message)}
          <button onClick={() => setToast(null)} aria-label={t('Dismiss', 'بستن')}>
            <X size={17} />
          </button>
        </div>
      )}
      {toast && modal && toast.error && (
        <div role="alert" className="toast error">
          {l(toast.message)}
        </div>
      )}
    </Context.Provider>
  );
}
