'use client';
import { useState } from 'react';
import {
  Blocks,
  Building2,
  Cable,
  Check,
  CircleCheckBig,
  Globe2,
  History,
  KeyRound,
  LockKeyhole,
  PlugZap,
  RefreshCcw,
  Save,
  Settings2,
  Unplug,
  UserRoundCog,
} from 'lucide-react';
import { bi, roles, same } from '@/lib/catalog';
import { connectionNames, getService, integrations, type Service } from '@/lib/services';
import { usePlatform } from './platform';
import {
  Arrow,
  Button,
  DemoNote,
  Empty,
  Field,
  Guard,
  Heading,
  Language,
  Modal,
  PanelHead,
  Pill,
  SearchField,
  Tabs,
} from './ui';
import { ServiceLogo } from './logos';
import { TeamAccess } from './access';
import { Timeline } from './tasks';
import { plans } from './plans';

export function ConnectionStatus({ id }: { id: string }) {
  const { w, l } = usePlatform();
  const mode = w.services[id].mode;
  return (
    <Pill tone={['', 'attention', 'info'][mode]} dot>
      {l(connectionNames[mode])}
    </Pill>
  );
}
export function ServiceCard({ svc }: { svc: Service }) {
  const { open, t, l } = usePlatform();
  return (
    <article className="panel service-card stack lift">
      <div className="spread">
        <ServiceLogo id={svc.key} />
        <ConnectionStatus id={svc.key} />
      </div>
      <div>
        <h3>{l(svc.name)}</h3>
        <small>{l(svc.type)}</small>
      </div>
      <p>{l(svc.description)}</p>
      <Button variant="outline" onClick={() => open({ kind: 'connect', id: svc.key })}>
        <Settings2 size={16} />
        {t('Configure', 'پیکربندی')}
      </Button>
    </article>
  );
}
export function ConnectDialog({ id }: { id: string }) {
  const { w, l, t, open, can, send, go } = usePlatform();
  const svc = getService(id);
  const config = w.services[id];
  const disabled = !can('config');
  const [values, setValues] = useState([...config.values]);
  const [testing, setTesting] = useState(false);
  const [tested, setTested] = useState(false);
  const valid = values.length === svc.fields.length && values.every((s) => !!s.trim());
  function save(mode: number) {
    if (
      send(
        { type: 'config', key: id, values: mode === 0 ? svc.fields.map((f) => f[1]) : values, mode },
        mode === 2
          ? bi('Simulation enabled · No live connection', 'شبیه‌سازی فعال شد · بدون اتصال واقعی')
          : bi('Configuration updated', 'پیکربندی به‌روز شد'),
      )
    )
      open(null);
  }
  const test = () => {
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      setTested(true);
    }, 700);
  };
  return (
    <Modal
      title={l(svc.name)}
      subtitle={l(svc.type)}
      footer={
        disabled ? (
          <Button variant="outline" onClick={() => open(null)}>
            {t('Close', 'بستن')}
          </Button>
        ) : (
          <>
            <Button variant="outline" disabled={!valid || testing} onClick={() => save(1)}>
              {t('Save configuration', 'ذخیره تنظیمات')}
            </Button>
            <Button disabled={!valid || testing} onClick={() => save(2)}>
              <PlugZap size={16} />
              {t('Simulate connection', 'شبیه‌سازی اتصال')}
            </Button>
          </>
        )
      }
    >
      <div className="stack">
        <div className="row">
          <ServiceLogo id={id} />
          <div className="grow">
            <ConnectionStatus id={id} />
          </div>
          {config.mode > 0 && !disabled && (
            <Button variant="text" onClick={() => save(0)}>
              <Unplug size={15} />
              {t('Reset', 'بازنشانی')}
            </Button>
          )}
        </div>
        <DemoNote>
          {t(
            'Simulation only. Use fictional settings, never passwords or tokens. No network requests are sent to this provider.',
            'فقط شبیه‌سازی است. از اطلاعات ساختگی استفاده کنید و رمز یا توکن وارد نکنید. درخواستی به سرویس‌دهنده ارسال نمی‌شود.',
          )}
        </DemoNote>
        {svc.fields.map(([label], i) => (
          <Field label={l(label)} key={i}>
            <input
              dir="ltr"
              disabled={disabled || testing}
              value={values[i] ?? ''}
              onChange={(e) => {
                setValues(values.map((v, j) => (i === j ? e.target.value : v)));
                setTested(false);
              }}
              maxLength={120}
              required
            />
          </Field>
        ))}
        <Button variant="outline" onClick={test} disabled={!valid || testing}>
          {testing ? <RefreshCcw className="spinning" size={16} /> : <Cable size={16} />}
          {testing ? t('Simulating…', 'در حال شبیه‌سازی…') : t('Run simulated test', 'اجرای تست نمایشی')}
        </Button>
        {tested && !testing && (
          <p className="row positive">
            <CircleCheckBig size={16} />
            {t(
              'Simulated test passed. Not connected to a live service.',
              'آزمایش نمایشی موفق بود. به سرویس واقعی متصل نیست.',
            )}
          </p>
        )}
        {(id === 'pbx' || id === 'asterisk') && (
          <Button variant="text" onClick={() => go('voice/infrastructure')}>
            {t('Open VoIP administration', 'مدیریت زیرساخت تلفن')}
            <Arrow size={15} />
          </Button>
        )}
      </div>
    </Modal>
  );
}
export function Integrations() {
  const { w, t, l, n } = usePlatform();
  const [term, setTerm] = useState('');
  const [mode, setMode] = useState(-1);
  const visible = integrations.filter(
    (i) =>
      (mode === -1 || w.services[i.key].mode === mode) &&
      [i.name, i.type, i.description].some((a) =>
        (a.en + ' ' + a.fa).toLowerCase().includes(term.trim().toLowerCase()),
      ),
  );
  return (
    <>
      <Heading
        title={t('Integration center', 'مرکز یکپارچه‌سازی')}
        sub={t(
          'Manage the systems your digital workforce can use.',
          'سیستم‌های در دسترس نیروی کار دیجیتال را مدیریت کنید.',
        )}
      />
      <div className="stack loose">
        <div className="connection-summary panel">
          <div className="row">
            <span className="tile-icon">
              <Blocks size={22} />
            </span>
            <div>
              <strong>{t('Demo environment', 'محیط آزمایشی')}</strong>
              <p>
                {t(
                  'Configuration saves settings only. Simulations use sample data.',
                  'پیکربندی فقط تنظیمات را ذخیره می‌کند. شبیه‌سازی با داده نمونه است.',
                )}
              </p>
            </div>
          </div>
          <div className="row wrap">
            <Pill dot>
              {n(0)} {t('Connected', 'اتصال واقعی')}
            </Pill>
            {[1, 2].map((i) => (
              <Pill key={i} tone={i === 1 ? 'attention' : 'info'} dot>
                {n(integrations.filter((s) => w.services[s.key].mode === i).length)} {l(connectionNames[i])}
              </Pill>
            ))}
          </div>
        </div>
        <div className="spread wrap">
          <SearchField
            value={term}
            set={setTerm}
            placeholder={t('Search integrations', 'جست‌وجوی سرویس‌ها')}
          />
          <select
            className="range"
            aria-label={t('Connection status', 'وضعیت اتصال')}
            value={mode}
            onChange={(e) => setMode(+e.target.value)}
          >
            <option value="-1">{t('All statuses', 'همه وضعیت‌ها')}</option>
            {connectionNames.map((label, i) => (
              <option value={i} key={i}>
                {l(label)}
              </option>
            ))}
          </select>
        </div>
        {visible.length ? (
          <div className="team-grid">
            {visible.map((s) => (
              <ServiceCard key={s.key} svc={s} />
            ))}
          </div>
        ) : (
          <Empty
            action={
              <Button
                variant="text"
                onClick={() => {
                  setMode(-1);
                  setTerm('');
                }}
              >
                {t('Clear filters', 'حذف فیلترها')}
              </Button>
            }
          >
            {t('No integrations found.', 'سرویسی پیدا نشد.')}
          </Empty>
        )}
      </div>
    </>
  );
}
function AccountSettings() {
  const { t, l, send, can, w, identity, limited, open, logout } = usePlatform();
  const [name, setName] = useState(w.company);
  const [owner, setOwner] = useState(w.owner);
  const disabled = !can('company');
  return (
    <div className="grid-2 settings-layout">
      <section className="panel">
        <PanelHead title={t('Workspace details', 'مشخصات فضای کاری')} icon={Building2} />
        <div className="stack">
          <Field label={t('Company name', 'نام شرکت')}>
            <input
              type="text"
              disabled={disabled}
              maxLength={100}
              value={l(name)}
              onChange={(e) => setName(same(e.target.value))}
            />
          </Field>
          <Field label={t('Owner name', 'نام مالک')}>
            <input
              type="text"
              maxLength={100}
              disabled={disabled}
              value={l(owner)}
              onChange={(e) => setOwner(same(e.target.value))}
            />
          </Field>
          <Button
            disabled={disabled || !l(name).trim() || !l(owner).trim()}
            onClick={() => send({ type: 'company', name: l(name), owner: l(owner) })}
          >
            <Save size={16} />
            {t('Save changes', 'ذخیره تغییرات')}
          </Button>
        </div>
      </section>
      <section className="panel">
        <PanelHead title={t('Account & language', 'حساب و زبان')} icon={Globe2} />
        <div className="stack">
          <div className="spread">
            <span>{t('Change language', 'تغییر زبان')}</span>
            <Language long />
          </div>
          <hr />
          <strong className="break">{identity || t('Guest demo', 'دموی مهمان')}</strong>
          <p>
            {limited
              ? t('Temporary access to a shared demo workspace.', 'دسترسی موقت به فضای کاری نمایشی مشترک.')
              : identity
                ? t(
                    'Your private demo workspace is saved to your account.',
                    'فضای نمایشی شخصی در حساب شما ذخیره می‌شود.',
                  )
                : t(
                    'Guest data stays in this browser. Register for a separate workspace with cloud saves.',
                    'اطلاعات مهمان در این مرورگر می‌ماند. برای فضای مستقل با ذخیره‌سازی آنلاین ثبت‌نام کنید.',
                  )}
          </p>
          <div className="row">
            {!identity && (
              <Button onClick={() => open({ kind: 'register' })}>{t('Register', 'ثبت‌نام')}</Button>
            )}
            <Button variant="outline" onClick={() => (identity ? void logout() : open({ kind: 'login' }))}>
              {identity ? t('Sign out', 'خروج') : t('Sign in', 'ورود')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
function RolePermissions() {
  const { w, l, t, send, go, limited } = usePlatform();
  const rules = [
    bi('Read dashboard & reports', 'دیدن داشبورد و گزارش‌ها'),
    bi('Chat & assign tasks', 'گفت‌وگو و واگذاری کار'),
    bi('Manage customer records', 'مدیریت اطلاعات مشتریان'),
    bi('Review standard approvals', 'بررسی درخواست تأیید'),
    bi('Resolve escalations', 'رسیدگی به ارجاع‌ها'),
    bi('Hire & manage AI employees', 'استخدام و مدیریت کارمندان'),
    bi('Configure tools & policies', 'تنظیم ابزارها و سیاست‌ها'),
  ];
  return (
    <div className="stack">
      <DemoNote>
        {limited
          ? t(
              'Your role is assigned by the workspace owner. You cannot change it.',
              'نقش شما توسط مالک تعیین شده و قابل تغییر نیست.',
            )
          : t(
              'As the workspace owner you can preview a role. Permission checks apply to the demo until you switch back. This does not invite another user.',
              'به‌عنوان مالک می‌توانید نقش‌ها را آزمایش کنید. تا تغییر مجدد نقش، دسترسی‌های انتخابی در دمو اعمال می‌شود. کاربر دیگری دعوت نمی‌شود.',
            )}
      </DemoNote>
      <div className="grid-3">
        {roles.map((r, i) => (
          <button
            disabled={limited}
            key={i}
            onClick={() =>
              send({ type: 'role', role: i }, bi('Preview role changed', 'نقش نمایشی تغییر کرد'))
            }
            className={'panel row role-option ' + (w.role === i ? 'selected' : '')}
            aria-pressed={w.role === i}
          >
            <span className="tile-icon">
              <UserRoundCog size={22} />
            </span>
            <div className="grow">
              <h3>{l(r)}</h3>
              <small>
                {i === 0
                  ? t('Full control', 'کنترل کامل')
                  : i === 1
                    ? t('Manage daily work', 'مدیریت کارهای روزانه')
                    : t('Read only', 'فقط مشاهده')}
              </small>
            </div>
            {w.role === i && <Check size={18} className="accent" />}
          </button>
        ))}
      </div>
      <section className="panel">
        <PanelHead title={t('Access matrix', 'جدول دسترسی‌ها')} icon={KeyRound} />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t('Permission', 'مجوز')}</th>
                {roles.map((r) => (
                  <th key={r.en}>{l(r)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rules.map((r, i) => (
                <tr key={r.en}>
                  <td>{l(r)}</td>
                  {[true, i < 4, !i].map((ok, j) => (
                    <td key={j}>
                      {ok ? (
                        <Check size={17} className="positive" aria-label={t('Allowed', 'مجاز')} />
                      ) : (
                        <LockKeyhole size={15} aria-label={t('Locked', 'غیرمجاز')} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Guard />
      <Button variant="text" onClick={() => go('team')}>
        {t('Manage individual employee access', 'مدیریت مجوزهای هر کارمند')}
        <Arrow size={16} />
      </Button>
    </div>
  );
}
export function Settings() {
  const { w, path, t, l, go, n, open, can } = usePlatform();
  const pages = ['workspace', 'roles', 'audit', 'plan', 'access'];
  const i = Math.max(pages.indexOf(path[1]), 0);
  const [term, setTerm] = useState('');
  return (
    <>
      <Heading
        title={t('Settings', 'تنظیمات')}
        sub={t(
          'Workspace identity, supervision and access policies.',
          'مشخصات فضای کاری، نظارت و سیاست‌های دسترسی.',
        )}
      />
      <Tabs
        items={[
          bi('Workspace', 'فضای کاری'),
          bi('Roles & security', 'نقش‌ها و امنیت'),
          bi('Audit log', 'تاریخچه رویدادها'),
          bi('Plan', 'طرح'),
          bi('Team access', 'دسترسی تیم'),
        ]}
        value={i}
        set={(i) => go('settings/' + pages[i])}
      />
      {i === 4 ? (
        <TeamAccess />
      ) : i === 0 ? (
        <AccountSettings />
      ) : i === 1 ? (
        <RolePermissions />
      ) : i === 2 ? (
        <div className="stack">
          <SearchField
            value={term}
            set={setTerm}
            placeholder={t('Search activity', 'جست‌وجوی فعالیت‌ها')}
          />
          <section className="panel">
            <PanelHead
              title={t('Audit log', 'تاریخچه رویدادها')}
              icon={History}
              action={<Pill>{n(w.logs.length)}</Pill>}
            />
            <Timeline
              verbose
              items={w.logs.filter((x) =>
                (l(x.detail) + l(x.label)).toLowerCase().includes(term.toLowerCase()),
              )}
            />
          </section>
        </div>
      ) : (
        <div className="stack">
          <DemoNote>
            {t(
              'Demo preference only. No payments or active subscriptions.',
              'انتخاب آزمایشی طرح؛ بدون پرداخت یا اشتراک واقعی.',
            )}
          </DemoNote>
          <div className="grid-4">
            {[
              ...plans,
              {
                name: bi('Custom enterprise', 'سازمانی اختصاصی'),
                tag: bi('Tailored rollout', 'استقرار متناسب با نیاز شما'),
              },
            ].map((p, i) => (
              <section key={i} className="panel stack">
                <h3>{l(p.name)}</h3>
                <p className="grow">{l(p.tag)}</p>
                <Button
                  disabled={i === w.plan || !can('plan')}
                  variant={i === w.plan ? 'danger' : 'outline'}
                  onClick={() => open({ kind: 'plans', plan: i })}
                >
                  {i === w.plan ? t('Selected', 'انتخاب‌شده') : t('Choose', 'انتخاب')}
                </Button>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
