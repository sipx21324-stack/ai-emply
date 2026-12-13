'use client';
import { useState, type FormEvent } from 'react';
import { Check, LayoutDashboard, LockKeyhole } from 'lucide-react';
import { bi } from '@/lib/catalog';
import { usePlatform, apiHeaders } from './platform';
import { Arrow, Button, DemoNote, Field, Modal } from './ui';
import { Redeem } from './access';
import { Hiring, PreviewChat, Profile } from './hiring';
import { plans } from './plans';
import { AssignTask, Decision } from './tasks';
import { ConnectDialog } from './admin';
import { ContactDialog } from './crm';
import { TestCall } from './call-simulator';

function Auth({ register }: { register: boolean }) {
  const { t, go, signIn, open, modal } = usePlatform();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(0);
  const plan = modal?.plan;
  const [pass, setPass] = useState(false);
  if (pass)
    return (
      <Modal title={t('Use an access code', 'استفاده از کد دسترسی')}>
        <Redeem back={() => setPass(false)} />
      </Modal>
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(0);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch('/api/workspace', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ ...data, mode: register ? 'register' : 'login' }),
      });
      if (!r.ok) {
        setError(r.status);
        return;
      }
      const response = await r.json();
      signIn(response.identity, response.workspace);
      if (plan !== undefined) open({ kind: 'plans', plan });
      else go('overview');
    } catch {
      setError(500);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={register ? t('Create a workspace', 'ساخت فضای کاری') : t('Welcome back', 'خوش برگشتید')}
      subtitle={
        register
          ? t('Your own saved demo, with sample data', 'دموی شخصی با داده‌های نمونه و امکان ذخیره تغییرات')
          : t('Sign in to your saved workspace', 'وارد فضای کاری خود شوید')
      }
    >
      <form className="stack auth-form" onSubmit={submit}>
        {register && (
          <>
            <Field label={t('Full name', 'نام و نام خانوادگی')}>
              <input name="owner" autoComplete="name" maxLength={100} required />
            </Field>
            <Field label={t('Company', 'نام شرکت')}>
              <input name="company" autoComplete="organization" maxLength={100} required />
            </Field>
          </>
        )}
        <Field label={t('Work email', 'ایمیل کاری')}>
          <input
            name="email"
            dir="ltr"
            type="email"
            required
            maxLength={250}
            autoComplete="email"
            placeholder="name@company.com"
          />
        </Field>
        <Field
          label={t('Password', 'رمز عبور')}
          hint={register ? t('At least 8 characters', 'حداقل ۸ نویسه') : undefined}
        >
          <input
            required
            dir="ltr"
            minLength={8}
            maxLength={128}
            name="password"
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
          />
        </Field>
        {!!error && (
          <div role="alert" className="form-error">
            {error === 409
              ? t('An account with this email already exists.', 'این ایمیل قبلاً ثبت شده است.')
              : error === 401
                ? t('Incorrect email or password.', 'ایمیل یا رمز عبور نادرست است.')
                : t('Check your details and try again.', 'اطلاعات را بررسی و دوباره تلاش کنید.')}
          </div>
        )}
        <Button type="submit" disabled={busy}>
          {busy
            ? t('Please wait…', 'لطفاً صبر کنید…')
            : register
              ? t('Create free workspace', 'ساخت فضای کاری رایگان')
              : t('Sign in', 'ورود')}
          <Arrow size={18} />
        </Button>
        <div className="center muted">
          {register
            ? t('Already registered? ', 'قبلاً ثبت‌نام کرده‌اید؟ ')
            : t('New here? ', 'حساب ندارید؟ ')}
          <button
            type="button"
            className="text-link"
            onClick={() => open({ kind: register ? 'login' : 'register', plan })}
          >
            {register ? t('Sign in', 'وارد شوید') : t('Get started', 'ثبت‌نام کنید')}
          </button>
        </div>
        {!register && (
          <Button variant="text" onClick={() => setPass(true)}>
            <LockKeyhole size={16} />
            {t('Use an access code', 'استفاده از کد دسترسی')}
          </Button>
        )}
        <hr />
        <Button variant="outline" onClick={() => go('overview')}>
          <LayoutDashboard size={17} />
          {t('Continue with guest demo', 'ورود به دموی مهمان')}
        </Button>
        <DemoNote small>
          {t(
            'Guest work is saved in this browser and is separate from registered workspaces.',
            'دموی مهمان در همین مرورگر ذخیره می‌شود و از فضای کاربری ثبت‌شده جداست.',
          )}
        </DemoNote>
      </form>
    </Modal>
  );
}
function ChoosePlan({ plan }: { plan: number }) {
  const { t, l, send, go, identity, open, can } = usePlatform();
  const info = plans[plan];
  return (
    <Modal
      title={info ? l(info.name) : t('Custom enterprise', 'طرح سازمانی اختصاصی')}
      footer={
        <>
          <Button variant="outline" onClick={() => open(null)}>
            {t('Cancel', 'انصراف')}
          </Button>
          <Button
            disabled={!can('plan')}
            onClick={() => {
              if (send({ type: 'plan', plan }, bi('Demo plan updated', 'طرح نمایشی به‌روز شد')))
                go('settings/plan');
            }}
          >
            {t('Use in demo', 'انتخاب برای دمو')}
            <Arrow size={16} />
          </Button>
        </>
      }
    >
      <div className="stack">
        <h3>
          {info ? l(info.tag) : t('Custom employee and task limits', 'تعداد کارمند و حجم کار توافقی')}
        </h3>
        {(
          info?.features ?? [
            bi('Tailored multi-department workflows', 'گردش کار اختصاصی بین دپارتمان‌ها'),
            bi('Custom usage and pricing', 'تعیین میزان استفاده و قیمت توافقی'),
            bi('Dedicated implementation plan', 'برنامه استقرار اختصاصی'),
          ]
        ).map((f) => (
          <div key={f.en} className="row">
            <Check className="accent" size={16} />
            {l(f)}
          </div>
        ))}
        <DemoNote>
          {t(
            'This saves a plan preference, not a subscription. No billing or usage limits apply to the demo.',
            'این انتخاب تنها به‌عنوان طرح مورد نظر ذخیره می‌شود. در دمو پرداخت و محدودیت مصرف وجود ندارد.',
          )}
        </DemoNote>
        {!identity && (
          <Button variant="text" onClick={() => open({ kind: 'register', plan })}>
            {t('Register for a saved workspace', 'ثبت‌نام و ذخیره در فضای شخصی')}
            <Arrow size={15} />
          </Button>
        )}
      </div>
    </Modal>
  );
}
export function Dialogs() {
  const { modal, open, t, identity } = usePlatform();
  if (!modal) return null;
  switch (modal.kind) {
    case 'login':
    case 'register':
      return <Auth register={modal.kind === 'register'} />;
    case 'profile':
      return <Profile person={modal.person ?? 0} />;
    case 'preview':
      return <PreviewChat person={modal.person ?? 0} back={modal.back} />;
    case 'hire':
      return <Hiring />;
    case 'assign':
      return <AssignTask />;
    case 'decision':
    case 'result':
      return <Decision />;
    case 'connect':
      return <ConnectDialog id={modal.id ?? 'pbx'} />;
    case 'contact':
      return <ContactDialog />;
    case 'plans':
      return <ChoosePlan plan={modal.plan ?? 1} />;
    case 'voice-test':
      return <TestCall />;
    case 'notice':
      return (
        <Modal
          title={t('About this demo', 'درباره نسخه نمایشی')}
          footer={<Button onClick={() => open(null)}>{t('Got it', 'متوجه شدم')}</Button>}
        >
          <div className="stack">
            <p>
              {t(
                'This prototype simulates AI employees, financial data, task outcomes, calls and system connections. It cannot contact customers, transfer funds or change your company systems. Use fictional data only.',
                'کارمندان، داده‌های مالی، نتایج کارها، تماس‌ها و اتصال‌ها در این نمونه شبیه‌سازی شده‌اند. این نسخه نمی‌تواند با مشتری تماس بگیرد، وجهی جابه‌جا کند یا سیستم‌های شما را تغییر دهد. فقط از داده‌های ساختگی استفاده کنید.',
              )}
            </p>
            <DemoNote>
              {identity
                ? t('Changes are saved to your workspace.', 'تغییرات در حساب شما ذخیره می‌شود.')
                : t(
                    'Guest changes are saved in this browser only.',
                    'تغییرات مهمان فقط در همین مرورگر ذخیره می‌شود.',
                  )}
            </DemoNote>
          </div>
        </Modal>
      );
  }
}
