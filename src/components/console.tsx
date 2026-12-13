'use client';
import { useState } from 'react';
import {
  Activity,
  AudioLines,
  Bell,
  Blocks,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesCombined,
  ChevronDown,
  CircleCheckBig,
  CircleUserRound,
  Clock3,
  ContactRound,
  FileBarChart2,
  House,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Store,
  UserRoundCheck,
  UsersRound,
  X,
} from 'lucide-react';
import { bi, roles } from '@/lib/catalog';
import { doneCount, isReview, nameOf, staffStatus } from '@/lib/workspace';
import { usePlatform } from './platform';
import {
  Arrow,
  Avatar,
  Brand,
  Button,
  Heading,
  HireButton,
  IconButton,
  Language,
  Office,
  PanelHead,
  Pill,
  Status,
} from './ui';
import { Chart, Legend, Metric, Range } from './charts';
import { Departments, Marketplace, Team } from './workforce';
import { TaskList, Tasks } from './tasks';
import { EmployeePage } from './employee';
import { Integrations, Settings } from './admin';
import { Analytics } from './analytics';
import { CRM } from './crm';
import { Voice } from './voice';

const nav = [
  { id: 'overview', icon: LayoutDashboard, title: bi('Overview', 'نمای کلی') },
  { id: 'team', icon: UsersRound, title: bi('My AI employees', 'کارمندان هوشمند من') },
  { id: 'marketplace', icon: Store, title: bi('Employee marketplace', 'بازار کارمندان') },
  { id: 'departments', icon: Building2, title: bi('Departments', 'دپارتمان‌ها') },
  { id: 'tasks', icon: ListChecks, title: bi('Tasks & workflows', 'کارها و گردش کار') },
  { id: 'voice', icon: AudioLines, title: bi('Voice intelligence', 'هوش صوتی') },
  { id: 'crm', icon: ContactRound, title: bi('Customers · CRM', 'مدیریت مشتریان') },
  { id: 'performance', icon: ChartNoAxesCombined, title: bi('Performance', 'عملکرد') },
  { id: 'reports', icon: FileBarChart2, title: bi('Reports & analytics', 'گزارش‌ها و تحلیل') },
  { id: 'integrations', icon: Blocks, title: bi('Integrations', 'یکپارچه‌سازی‌ها') },
  { id: 'settings', icon: Settings2, title: bi('Settings', 'تنظیمات') },
];
const titles = [bi('Workforce', 'نیروی کار'), bi('Operations', 'عملیات'), bi('Management', 'مدیریت')];
function Sidebar({ dismiss }: { dismiss: () => void }) {
  const { w, t, l, n, go, path } = usePlatform();
  const selected = path[0] === 'employee' ? 'team' : path[0];
  const pending = w.tasks.filter((x) => isReview(x.status)).length;
  const navigate = (dest: string) => {
    dismiss();
    go(dest);
  };
  return (
    <aside className="sidebar">
      <div className="sidebar-top spread">
        <Brand />
        <IconButton icon={X} className="mobile-only" label={t('Close', 'بستن')} onClick={dismiss} />
      </div>
      <div className="sidebar-content">
        <button className="company-switch row" onClick={() => navigate('settings')}>
          <span className="org-icon">
            <Building2 size={19} />
          </span>
          <div className="grow">
            <strong className="truncate">{l(w.company)}</strong>
            <small>{t('Demo workspace', 'فضای کاری نمایشی')}</small>
          </div>
          <Arrow chevron size={16} />
        </button>
        <nav aria-label={t('Workspace', 'فضای کار')}>
          {[nav.slice(0, 4), nav.slice(4, 7), nav.slice(7)].map((group, gi) => (
            <div key={gi} className="nav-group">
              <span>{l(titles[gi])}</span>
              {group.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={selected === item.id ? 'active' : ''}
                    aria-current={selected === item.id ? 'page' : undefined}
                    onClick={() => navigate(item.id)}
                  >
                    <Icon size={19} />
                    {l(item.title)}
                    {item.id === 'tasks' && pending > 0 && <b>{n(pending)}</b>}
                    {item.id === 'voice' && <i className="voice-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <button onClick={() => navigate('home')}>
          <House size={17} />
          {t('Back to website', 'بازگشت به سایت')}
          <Arrow back size={15} />
        </button>
      </div>
    </aside>
  );
}
function Topbar({ toggle }: { toggle: () => void }) {
  const { path, w, identity, limited, t, l, n, go, open, logout } = usePlatform();
  const display = limited && identity ? identity : l(w.owner);
  const [user, setUser] = useState(false);
  const current = nav.find((x) => x.id === path[0]) ?? nav[1];
  const Icon = current.icon;
  const count = w.tasks.filter((x) => isReview(x.status)).length;
  return (
    <header className="topbar spread">
      <div className="row">
        <IconButton
          className="mobile-only"
          icon={Menu}
          label={t('Main menu', 'منوی اصلی')}
          onClick={toggle}
        />
        <div className="crumb row">
          <Icon size={18} />
          <span>{l(current.title)}</span>
        </div>
        <button className="demo-tag" onClick={() => open({ kind: 'notice' })}>
          <i className="dot signature" />
          {t('Demo mode', 'نسخه نمایشی')}
        </button>
      </div>
      <div className="row top-actions">
        <Language />
        <span className="head-divider" />
        <button
          className="notifications icon-btn"
          aria-label={t(`${count} approvals pending`, `${n(count)} درخواست تأیید`)}
          onClick={() => go('tasks/approvals')}
        >
          <Bell size={19} />
          {count > 0 && <i />}
        </button>
        <div className="user-menu">
          <button
            className="row"
            aria-expanded={user}
            aria-label={t('Account', 'حساب کاربری')}
            onClick={() => setUser(!user)}
          >
            <span className="user-avatar">{display.slice(0, 1).toUpperCase()}</span>
            <div className="user-name">
              <strong className="truncate">{display}</strong>
              <small>{l(roles[w.role])}</small>
            </div>
            <ChevronDown size={14} />
          </button>
          {user && (
            <>
              <button
                className="dismiss-layer"
                aria-label={t('Close', 'بستن')}
                onClick={() => setUser(false)}
              />
              <div className="account-options">
                <div>
                  <strong>{display}</strong>
                  <small>{identity ?? t('Guest demo · local data', 'دموی مهمان · داده‌های محلی')}</small>
                </div>
                <button
                  onClick={() => {
                    setUser(false);
                    go('settings');
                  }}
                >
                  <Settings2 size={16} />
                  {t('Workspace settings', 'تنظیمات فضای کاری')}
                </button>
                <button
                  onClick={() => {
                    setUser(false);
                    go('settings/roles');
                  }}
                >
                  <ShieldCheck size={16} />
                  {limited ? t('Permissions', 'مجوزها') : t('Preview roles', 'آزمایش نقش‌ها')}
                </button>
                {!identity && (
                  <button
                    onClick={() => {
                      setUser(false);
                      open({ kind: 'register' });
                    }}
                  >
                    <CircleUserRound size={16} />
                    {t('Register', 'ثبت‌نام')}
                  </button>
                )}
                <button
                  onClick={() => {
                    setUser(false);
                    if (identity) void logout();
                    else open({ kind: 'login' });
                  }}
                >
                  {identity ? <LogOut size={16} /> : <LogIn size={16} />}
                  {identity ? t('Sign out', 'خروج از حساب') : t('Sign in', 'ورود')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
export function OfficePanel() {
  const { t, w, l, go } = usePlatform();
  return (
    <div className="panel office-panel">
      <PanelHead
        title={t('Digital office', 'دفتر کار دیجیتال')}
        icon={BriefcaseBusiness}
        action={
          <Button variant="text" onClick={() => go('team')}>
            {t('All employees', 'همه کارمندان')}
            <Arrow size={15} />
          </Button>
        }
      />
      <Office consoleMode />
      {w.team.length > 4 && (
        <div className="office-more">
          {w.team.slice(4).map((s) => (
            <button className="row" onClick={() => go('employee/' + s.uid)} key={s.uid}>
              <Avatar id={s.person} size={29} status={staffStatus(s, w)} />
              <span>{l(nameOf(s))}</span>
              <Status staff={s} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Overview() {
  const { w, t, l, go, n, date } = usePlatform();
  const [range, setRange] = useState(0);
  const [today] = useState(() => Date.now());
  const done = w.team.reduce((total, s) => total + doneCount(s, w), 0);
  const pending = w.tasks.filter((t) => isReview(t.status));
  const metrics = [
    {
      icon: UsersRound,
      title: t('Total AI employees', 'کل کارمندان هوشمند'),
      value: n(w.team.length),
      dest: 'team',
    },
    {
      icon: UserRoundCheck,
      title: t('Active employees', 'کارمندان فعال'),
      value: n(w.team.filter((s) => !s.paused).length),
      dest: 'team/active',
      tone: 'var(--ice)',
    },
    {
      icon: CircleCheckBig,
      title: t('Tasks completed', 'کارهای تکمیل‌شده'),
      value: n(done),
      dest: 'performance',
    },
    {
      icon: Clock3,
      title: t('Pending approvals', 'در انتظار تأیید'),
      value: n(pending.length),
      dest: 'tasks/approvals',
      tone: 'var(--violet-soft)',
    },
    {
      icon: Activity,
      title: t('Est. time saved', 'زمان ذخیره‌شده تخمینی'),
      value: n(Math.round(done * 0.123)) + t(' h', ' ساعت'),
      dest: 'reports',
    },
  ];
  return (
    <>
      <Heading
        title={t('Workforce overview', 'نمای کلی نیروی کار')}
        sub={`${l(w.company)}  ·  ${date(today, 'full')}`}
        action={<HireButton />}
      />
      <div className="stack dash-layout">
        <div className="metrics-grid">
          {metrics.map((m, i) => (
            <Metric {...m} key={i} index={i + 1} action={() => go(m.dest)} />
          ))}
        </div>
        <div className="overview-middle">
          <OfficePanel />
          <section className="panel performance-panel">
            <PanelHead
              title={t('Workforce performance', 'عملکرد نیروی کار')}
              icon={ChartNoAxesCombined}
              action={<Range value={range} set={setRange} />}
            />
            <div className="row big-stat">
              <b>{n([done, done * 4 + 236, done * 12 + 621][range])}</b>
              <span>{t('tasks completed', 'کار تکمیل‌شده')}</span>
              <Pill tone="success">
                <bdi dir="ltr">
                  +{n([12.4, 9.7, 16.2][range], 1)}
                  {t('%', '٪')}
                </bdi>
              </Pill>
            </div>
            <Legend label={t('This period', 'دوره جاری')} />
            <Chart range={range} limit={[280, 600, 1600][range]} />
          </section>
        </div>
        <div className="overview-bottom">
          <section className="panel">
            <PanelHead
              title={t('Latest tasks', 'آخرین کارها')}
              icon={ListChecks}
              action={
                <Button variant="text" onClick={() => go('tasks')}>
                  {t('All tasks', 'همه کارها')}
                  <Arrow size={15} />
                </Button>
              }
            />
            <TaskList compact tasks={w.tasks.slice(0, 5)} />
          </section>
          <section className="panel">
            <PanelHead
              title={t('Approval queue', 'صف تأیید')}
              icon={ShieldCheck}
              action={<Pill tone="attention">{n(pending.length)}</Pill>}
            />
            <TaskList tasks={pending.slice(0, 3)} approval compact />
            {pending.length > 0 && (
              <Button className="full" variant="outline" onClick={() => go('tasks/approvals')}>
                {t('Review queue', 'بررسی درخواست‌ها')}
                <Arrow size={16} />
              </Button>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
function View() {
  const { path } = usePlatform();
  switch (path[0]) {
    case 'marketplace':
      return <Marketplace />;
    case 'team':
      return <Team />;
    case 'departments':
      return <Departments />;
    case 'employee':
      return <EmployeePage key={path[1]} />;
    case 'tasks':
      return <Tasks />;
    case 'settings':
      return <Settings />;
    case 'integrations':
      return <Integrations />;
    case 'performance':
      return <Analytics />;
    case 'reports':
      return <Analytics reports />;
    case 'voice':
      return <Voice />;
    case 'crm':
      return <CRM />;
    default:
      return <Overview />;
  }
}
export function Console() {
  const { path, t, w, go, l, limited } = usePlatform();
  const [mobile, setMobile] = useState(false);
  return (
    <div
      className={'console ' + (mobile ? 'open-sidebar' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setMobile(false);
      }}
    >
      {mobile && (
        <button className="sidebar-mask" onClick={() => setMobile(false)} aria-label={t('Close', 'بستن')} />
      )}
      <Sidebar dismiss={() => setMobile(false)} />
      <div className="console-content">
        <Topbar toggle={() => setMobile(true)} />
        <main key={path[0]} className="console-main">
          {w.role !== 0 && (
            <div className="role-strip spread">
              <span>
                {limited ? t('Access: ', 'دسترسی: ') : t('Previewing role: ', 'نقش نمایشی: ')}
                {l(roles[w.role])}
              </span>
              <button onClick={() => go('settings/roles')}>
                {limited ? t('Permissions', 'مجوزها') : t('Change role', 'تغییر نقش')}
              </button>
            </div>
          )}
          <View />
          <footer className="console-foot">
            <ShieldCheck size={14} />
            {t(
              'Demo workspace · Data, AI responses and integrations are simulated.',
              'فضای نمایشی · داده‌ها، پاسخ‌های هوش مصنوعی و اتصال‌ها شبیه‌سازی شده‌اند.',
            )}
          </footer>
        </main>
      </div>
    </div>
  );
}
