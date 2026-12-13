'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { bi, roles } from '@/lib/catalog';
import { apiHeaders, usePlatform } from './platform';
import { Arrow, Button, DemoNote, Empty, Field, PanelHead, Pill } from './ui';

type Ticket = { id: string; label: string; role: number; expires: string; claimed: string | null };
export function Redeem({ back }: { back: () => void }) {
  const { t, signIn, go } = usePlatform();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function redeem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = new FormData(e.currentTarget).get('code');
    setBusy(true);
    setError(false);
    try {
      const res = await fetch('/api/access', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ code }),
      });
      if (!res.ok) throw Error('expired');
      const account = await res.json();
      signIn(account.identity, account.workspace, true);
      go('overview');
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="stack" onSubmit={redeem}>
      <Field
        label={t('One-time access code', 'کد دسترسی یک‌بارمصرف')}
        hint={t(
          'Use a pass from the workspace owner. Access expires within eight hours.',
          'کد را از مالک فضای کاری دریافت کنید. این دسترسی حداکثر هشت ساعت اعتبار دارد.',
        )}
      >
        <input name="code" dir="ltr" maxLength={64} required autoComplete="off" spellCheck={false} />
      </Field>
      {error && (
        <div className="form-error" role="alert">
          {t('Invalid, expired or already used code.', 'کد نامعتبر، منقضی یا قبلاً استفاده شده است.')}
        </div>
      )}
      <Button type="submit" disabled={busy}>
        {t('Enter workspace', 'ورود به فضای کاری')}
        <Arrow size={17} />
      </Button>
      <Button variant="text" onClick={back}>
        {t('Use email and password', 'ورود با ایمیل و رمز عبور')}
      </Button>
    </form>
  );
}
export function TeamAccess() {
  const { w, t, l, n, date, notify, identity, open, go, refresh, limited } = usePlatform();
  const [passes, setPasses] = useState<Ticket[]>([]);
  const [label, setLabel] = useState('');
  const [role, setRole] = useState(2);
  const [code, setCode] = useState({ id: '', value: '' });
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const allowed = !!identity && !w.role && !limited;
  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    async function list() {
      try {
        const r = await fetch('/api/access', { cache: 'no-store', signal: controller.signal });
        if (r.ok) setPasses((await r.json()).passes);
      } catch {
        if (!controller.signal.aborted)
          notify(bi('Could not load passes.', 'بارگذاری کدهای دسترسی ممکن نشد.'), true);
      }
    }
    void list();
    window.addEventListener('focus', list);
    return () => {
      controller.abort();
      window.removeEventListener('focus', list);
    };
  }, [allowed, notify]);
  async function issue(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/access', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ label, role }),
      });
      if (res.status === 409) {
        notify(
          bi(
            'Revoke an existing pass before creating another.',
            'برای صدور کد جدید، یکی از کدهای فعال را لغو کنید.',
          ),
          true,
        );
        return;
      }
      if (!res.ok) throw Error('issue');
      const body = await res.json();
      setPasses((prev) => [body.pass, ...prev.filter((p) => p.id !== body.pass.id)]);
      setCode({ id: body.pass.id, value: body.code });
      setLabel('');
      setCopied(false);
      void refresh();
    } catch {
      notify(bi('The pass could not be issued.', 'صدور کد دسترسی ممکن نشد.'), true);
    } finally {
      setBusy(false);
    }
  }
  async function revoke(id: string) {
    if (confirm !== id) {
      setConfirm(id);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/access', {
        method: 'DELETE',
        headers: apiHeaders,
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw Error('revocation');
      setPasses((prev) => prev.filter((p) => p.id !== id));
      if (code.id === id) setCode({ id: '', value: '' });
      setConfirm('');
      notify(bi('Pass revoked. Server access has ended.', 'کد لغو شد. دسترسی به سرور پایان یافت.'));
      void refresh();
    } catch {
      notify(bi('Could not revoke this pass.', 'لغو کد ممکن نشد.'), true);
    } finally {
      setBusy(false);
    }
  }
  if (!identity)
    return (
      <section className="panel">
        <Empty
          icon={UserPlus}
          action={
            <div className="row">
              <Button onClick={() => open({ kind: 'register' })}>{t('Register', 'ثبت‌نام')}</Button>
              <Button variant="outline" onClick={() => open({ kind: 'login' })}>
                {t('Sign in', 'ورود')}
              </Button>
            </div>
          }
        >
          {t(
            'Register a private workspace to give others temporary access. Guests can try roles in the security tab.',
            'برای دسترسی موقت همکاران، فضای کاری اختصاصی بسازید. در دموی مهمان می‌توانید نقش‌ها را در بخش امنیت آزمایش کنید.',
          )}
        </Empty>
      </section>
    );
  if (!allowed)
    return (
      <section className="panel">
        <Empty
          icon={ShieldCheck}
          action={
            <Button variant="text" onClick={() => go('settings/roles')}>
              {t('View permissions', 'مشاهده مجوزها')}
              <Arrow size={16} />
            </Button>
          }
        >
          {t(
            'Only the workspace owner can manage access passes.',
            'فقط مالک فضای کاری می‌تواند دسترسی تیم را مدیریت کند.',
          )}
        </Empty>
      </section>
    );
  return (
    <div className="stack">
      <DemoNote>
        {t(
          'Only share with a trusted teammate. They can see this demo’s records and conversations. A pass can be used once via Sign in → Use an access code and expires 8 hours after creation.',
          'کد را فقط به همکار مورد اعتماد بدهید. او پرونده‌ها و گفت‌وگوهای دمو را می‌بیند. هر کد یک بار در «ورود ← استفاده از کد دسترسی» قابل استفاده است و ۸ ساعت پس از صدور منقضی می‌شود.',
        )}
      </DemoNote>
      <div className="grid-2 settings-layout">
        <section className="panel">
          <PanelHead icon={KeyRound} title={t('New access pass', 'کد دسترسی جدید')} />
          <form onSubmit={issue} className="stack">
            <Field label={t('Teammate name', 'نام همکار')}>
              <input value={label} maxLength={70} required onChange={(e) => setLabel(e.target.value)} />
            </Field>
            <Field
              label={t('Role', 'نقش')}
              hint={
                role === 1
                  ? t(
                      'Can assign tasks, handle routine approvals and update customers.',
                      'امکان واگذاری کار، بررسی درخواست‌های عادی و ویرایش مشتری.',
                    )
                  : t('Read only. No changes or approvals.', 'فقط مشاهده؛ بدون امکان تغییر یا تأیید.')
              }
            >
              <select value={role} onChange={(e) => setRole(+e.target.value)}>
                {[1, 2].map((i) => (
                  <option value={i} key={i}>
                    {l(roles[i])}
                  </option>
                ))}
              </select>
            </Field>
            <Button type="submit" disabled={busy || !label.trim()}>
              <UserPlus size={17} />
              {t('Create one-time code', 'صدور کد یک‌بارمصرف')}
            </Button>
            {code.value && (
              <Field
                label={t('Copy now — shown only once', 'اکنون کپی کنید؛ فقط یک بار نمایش داده می‌شود')}
              >
                <input dir="ltr" readOnly value={code.value} onFocus={(e) => e.target.select()} />
              </Field>
            )}
            {code.value && (
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code.value);
                    setCopied(true);
                  } catch {
                    notify(bi('Select and copy the code manually.', 'کد را انتخاب و دستی کپی کنید.'));
                  }
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? t('Copied', 'کپی شد') : t('Copy code', 'کپی کد')}
              </Button>
            )}
          </form>
        </section>
        <section className="panel">
          <PanelHead
            title={t('Temporary access', 'دسترسی موقت')}
            action={<Pill>{n(passes.length)}</Pill>}
          />
          {passes.length ? (
            <div className="stack">
              {passes.map((pass) => (
                <div key={pass.id} className="row-options">
                  <div className="spread wrap">
                    <div className="grow break">
                      <strong>{pass.label}</strong>
                      <small>
                        {l(roles[pass.role])} ·{' '}
                        {pass.claimed ? t('In use', 'استفاده‌شده') : t('Unused', 'استفاده‌نشده')}
                      </small>
                      <small>
                        {t('Expires', 'انقضا')} {date(Date.parse(pass.expires), 'short')} ·{' '}
                        {date(Date.parse(pass.expires), 'time')}
                      </small>
                    </div>
                    <div className="stack tight">
                      <Button
                        className="sm"
                        variant="danger"
                        disabled={busy}
                        onClick={() => revoke(pass.id)}
                      >
                        {confirm === pass.id ? t('Confirm revoke', 'تأیید لغو') : t('Revoke', 'لغو دسترسی')}
                      </Button>
                      {confirm === pass.id && (
                        <Button variant="text" onClick={() => setConfirm('')}>
                          {t('Cancel', 'انصراف')}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty>{t('No active passes.', 'کد فعالی وجود ندارد.')}</Empty>
          )}
        </section>
      </div>
    </div>
  );
}
