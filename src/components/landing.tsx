'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  AudioLines,
  BarChart3,
  Blocks,
  Check,
  ChevronDown,
  CirclePlay,
  CreditCard,
  Fingerprint,
  History,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  MousePointerClick,
  Network,
  Plus,
  ShieldCheck,
  UserRoundPlus,
  Users,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import { bi, departments, featured } from '@/lib/catalog';
import { usePlatform } from './platform';
import { Arrow, Avatar, Brand, Button, deptIcons, IconButton, Language, Office, Pill } from './ui';
import { DepartmentGrid, PersonCard } from './people-cards';
import { Chart, Legend, Range, Sparkline } from './charts';
import { Logo, ServiceLogo } from './logos';
import { integrations } from '@/lib/services';
import { Pricing } from './plans';

function Header() {
  const { t, l, section, go, open, fa, identity } = usePlatform();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState('');
  const head = useRef<HTMLElement>(null);
  useEffect(() => {
    function close(e: MouseEvent) {
      if (!head.current?.contains(e.target as Node)) {
        setMenu('');
        setDrawer(false);
      }
    }
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenu('');
        setDrawer(false);
      }
    }
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);
  const to = (name: string, route = false) => {
    setMenu('');
    setDrawer(false);
    if (route) go(name);
    else section(name);
  };
  const dropdown = (name: string, label: string, content: ReactNode) => (
    <div className="nav-item">
      <button aria-expanded={menu === name} onClick={() => setMenu(menu === name ? '' : name)}>
        {label}
        <ChevronDown size={14} />
      </button>
      {menu === name && <div className={'nav-panel ' + name}>{content}</div>}
    </div>
  );
  const productItems = [
    { id: 'how', label: t('How it works', 'نحوه کار'), icon: MousePointerClick },
    { id: 'preview', label: t('Workforce dashboard', 'داشبورد نیروی کار'), icon: LayoutDashboard },
    { id: 'voice', label: t('Voice intelligence', 'هوش صوتی'), icon: AudioLines, route: true },
    { id: 'crm', label: t('Customer management', 'مدیریت مشتریان'), icon: Users, route: true },
    { id: 'connections', label: t('Integrations', 'یکپارچه‌سازی‌ها'), icon: Blocks },
    { id: 'security', label: t('Enterprise security', 'امنیت سازمانی'), icon: ShieldCheck },
  ];
  const login = () => {
    setDrawer(false);
    setMenu('');
    if (identity) go('overview');
    else open({ kind: 'login' });
  };
  const start = () => {
    setDrawer(false);
    setMenu('');
    if (identity) go('marketplace');
    else open({ kind: 'register' });
  };
  const Out = fa ? ArrowUpLeft : ArrowUpRight;
  return (
    <header className="site-head" ref={head}>
      <div className="home-width head-inner">
        <div className="row">
          <IconButton
            className="menu-toggle"
            label={t('Menu', 'منو')}
            icon={drawer ? X : Menu}
            onClick={() => {
              setDrawer(!drawer);
              setMenu('');
            }}
          />
          <Brand />
        </div>
        <nav className={drawer ? 'expanded' : ''} aria-label={t('Primary navigation', 'منوی اصلی')}>
          {dropdown(
            'platform',
            t('Platform', 'پلتفرم'),
            productItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => to(item.id, item.route)}>
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            }),
          )}
          <button onClick={() => to('explore')}>{t('AI Employees', 'کارمندان هوش مصنوعی')}</button>
          {dropdown(
            'depts',
            t('Departments', 'دپارتمان‌ها'),
            departments.map((d, i) => {
              const Icon = deptIcons[i];
              return (
                <button key={i} onClick={() => to('marketplace/' + i, true)}>
                  <Icon size={18} />
                  {l(d.name)}
                </button>
              );
            }),
          )}
          <button onClick={() => to('pricing')}>{t('Pricing', 'تعرفه‌ها')}</button>
          <button onClick={() => to('faq')}>{t('FAQ', 'سوالات متداول')}</button>
          <button className="mobile-login" onClick={login}>
            {identity ? t('Dashboard', 'داشبورد') : t('Sign in', 'ورود')}
          </button>
        </nav>
        <div className="header-actions row">
          <Language />
          <div className="head-divider" />
          <button className="login-link" onClick={login}>
            {identity ? t('Dashboard', 'داشبورد') : t('Sign in', 'ورود')}
          </button>
          <Button onClick={start}>
            {identity ? t('Marketplace', 'استخدام') : t('Get started', 'شروع رایگان')}
            <Out size={17} strokeWidth={2.2} />
          </Button>
        </div>
      </div>
    </header>
  );
}
function Actions() {
  const { t, open, go, can } = usePlatform();
  return (
    <div className="hero-actions row">
      <Button className="large" onClick={() => (can('hire') ? open({ kind: 'hire' }) : go('marketplace'))}>
        {t('Hire Your First AI Employee', 'استخدام اولین کارمند هوش مصنوعی')}
        <Arrow size={21} />
      </Button>
      <Button className="large" variant="outline" onClick={() => go('overview')}>
        <CirclePlay size={22} />
        {t('Explore Demo', 'مشاهده دمو')}
      </Button>
    </div>
  );
}
function Hero() {
  const { t, fa } = usePlatform();
  return (
    <section className="hero" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <div className="home-width hero-content">
        <div className="hero-text">
          <div className="eyebrow">
            <i className="dot signature" />
            {t('The next generation of digital work', 'نسل جدید نیروی کار دیجیتال')}
          </div>
          {fa ? (
            <h1>
              <span>دیگه فقط نرم‌افزار استخدام نکن؛</span> <em>کارمند هوش مصنوعی</em>{' '}
              <b>
                استخدام کن<span>.</span>
              </b>
            </h1>
          ) : (
            <h1>
              <span>Don&apos;t Just Buy Software.</span>{' '}
              <b>
                Hire <em>AI</em>
              </b>{' '}
              <em>
                Employees<span>.</span>
              </em>
            </h1>
          )}
          <p>
            {t(
              "Your next employee doesn't need an office, a salary, or a day off. Build your intelligent digital workforce and let AI handle your business operations.",
              'کارمندهای هوشمندی استخدام کن که شبانه‌روز کار می‌کنند، وظایف واقعی انجام می‌دهند و عملکردشان قابل اندازه‌گیری است.',
            )}
          </p>
          <Actions />
          <div className="hero-assurance">
            <span>
              <CreditCard size={16} />
              {t('No credit card required', 'بدون نیاز به کارت بانکی')}
            </span>
            <i />
            <span>
              <Zap size={16} />
              {t('Set up in minutes', 'راه‌اندازی در چند دقیقه')}
            </span>
          </div>
        </div>
        <div className="hero-art">
          <Office />
        </div>
      </div>
    </section>
  );
}
function LogoStrip() {
  const { open, t } = usePlatform();
  return (
    <section className="logo-strip">
      <div className="home-width">
        <div className="strip-label">
          {t(
            'Designed to work with the tools you already use',
            'طراحی شده برای یکپارچگی با ابزارهای محبوب شما',
          )}
        </div>
        <div className="home-logos" dir="ltr">
          {['sheets', 'office', 'slack', 'crm', 'store', 'asterisk'].map((id) => {
            const svc = integrations.find((s) => s.key === id)!;
            return (
              <button
                className={'logo-' + id}
                key={id}
                aria-label={svc.name.en}
                title={svc.name.en}
                onClick={() => open({ kind: 'connect', id })}
              >
                {id === 'sheets' ? (
                  <>
                    <strong>Google</strong> Workspace
                  </>
                ) : id === 'crm' ? (
                  <Logo id={id} />
                ) : (
                  <>
                    <Logo id={id} />
                    <span>
                      {{ office: 'Microsoft', slack: 'slack', store: 'shopify', asterisk: 'asterisk' }[id]}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
function Intro({ caption, title, description }: { caption: string; title: string; description?: string }) {
  return (
    <div className="section-intro">
      <div className="section-cap">{caption}</div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
function How() {
  const { t, n } = usePlatform();
  const steps = [
    {
      title: t('Choose a role', 'نقش شغلی را انتخاب کن'),
      desc: t(
        'Explore employees by department, compare skills and try a conversation.',
        'کارمندان هر دپارتمان را ببین، مهارت‌ها را مقایسه کن و با آن‌ها گفت‌وگو کن.',
      ),
      icon: UserRoundPlus,
    },
    {
      title: t('Set boundaries', 'محدوده کار را مشخص کن'),
      desc: t(
        'Define responsibilities, select company tools and set approval rules.',
        'مسئولیت‌ها را تعیین کن، ابزارها را انتخاب کن و قوانین تأیید را مشخص کن.',
      ),
      icon: Network,
    },
    {
      title: t('Supervise the work', 'بر کار تیم نظارت کن'),
      desc: t(
        'Review results, approve sensitive tasks and follow performance over time.',
        'نتایج را مرور کن، کارهای حساس را تأیید کن و روند عملکرد را زیر نظر بگیر.',
      ),
      icon: BarChart3,
    },
  ];
  return (
    <section id="how" className="home-section home-width">
      <Intro
        caption={t('How it works', 'نحوه کار')}
        title={t('From hiring to the first assignment', 'از استخدام تا اولین مأموریت')}
      />
      <div className="grid-3 steps">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <article className="panel" key={i}>
              <div className="spread">
                <span className="tile-icon">
                  <Icon />
                </span>
                <b dir="ltr">
                  {n(0)}
                  {n(i + 1)}
                </b>
              </div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
function Explore() {
  const { t, go, n } = usePlatform();
  return (
    <section className="home-section tint" id="explore">
      <div className="home-width">
        <Intro
          caption={t('Employee marketplace', 'بازار کارمندان هوشمند')}
          title={t('Meet your next team members', 'با همکاران آینده‌ات آشنا شو')}
          description={t(
            'Explore roles with clear responsibilities and measurable outcomes.',
            'برای هر نقش، شرح وظایف، مهارت‌ها و شاخص‌های عملکرد را ببین.',
          )}
        />
        <div className="grid-4">
          {featured.map((p) => (
            <PersonCard key={p.id} p={p} compact />
          ))}
        </div>
        <div className="center">
          <Button className="large" variant="outline" onClick={() => go('marketplace')}>
            {t('Explore all 27 employees', `مشاهده هر ${n(27)} کارمند`)}
            <Arrow />
          </Button>
        </div>
        <div className="home-departments" id="departments">
          <h3>{t('Browse by department', 'مرور بر اساس دپارتمان')}</h3>
          <DepartmentGrid />
        </div>
      </div>
    </section>
  );
}
function Compare() {
  const { t, l } = usePlatform();
  const rows = [
    [
      bi('Getting started', 'شروع همکاری'),
      bi('Find candidates and onboard', 'جذب، مصاحبه و آموزش'),
      bi('Select a role and assign access', 'انتخاب نقش و تعیین دسترسی'),
    ],
    [
      bi('Availability', 'زمان فعالیت'),
      bi('Agreed work schedule', 'بازه‌های مشخص کاری'),
      bi('Configurable around the clock', 'قابل تنظیم به‌صورت شبانه‌روزی'),
    ],
    [
      bi('Cost model', 'مدل هزینه'),
      bi('Salary and benefits', 'حقوق و مزایا'),
      bi('Employees and usage', 'تعداد کارمندان و میزان استفاده'),
    ],
    [
      bi('Supervision', 'نظارت'),
      bi('Meetings and periodic reviews', 'جلسات و ارزیابی دوره‌ای'),
      bi('Activity logs and approvals', 'ثبت فعالیت و صف تأیید'),
    ],
    [
      bi('Best suited for', 'مناسب برای'),
      bi('Judgment, strategy and relationships', 'قضاوت، راهبرد و روابط انسانی'),
      bi('Repeatable, rules-based tasks', 'کارهای تکراری و قانون‌مند'),
    ],
  ];
  return (
    <section className="home-section home-width" id="compare">
      <Intro
        caption={t('A different kind of hire', 'رویکردی متفاوت به استخدام')}
        title={t('AI employees vs. traditional hiring', 'استخدام سنتی یا کارمند هوشمند؟')}
      />
      <div className="compare-table panel">
        <div>
          <strong>{t('Comparison', 'معیار')}</strong>
          <strong>{t('Traditional hiring', 'استخدام سنتی')}</strong>
          <strong>
            <span className="row">
              <UsersRound size={18} />
              {t('AI employees', 'کارمندان هوشمند')}
            </span>
          </strong>
        </div>
        {rows.map((row) => (
          <div key={row[0].en}>
            {row.map((item, i) => (
              <span key={i}>
                {i === 2 && <Check size={16} />}
                {l(item)}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
function Preview() {
  const { t, l, n, go } = usePlatform();
  const [range, setRange] = useState(0);
  const count = [1284, 5216, 15982][range];
  return (
    <section className="home-section preview-section" id="preview">
      <div className="home-width">
        <Intro
          caption={t('Interactive demo', 'پیش‌نمایش تعاملی')}
          title={t('Your workforce at a glance', 'تیم دیجیتال شما در یک نگاه')}
          description={t(
            'Explore the workforce dashboard with simulated activity and data.',
            'با داده‌ها و فعالیت‌های شبیه‌سازی‌شده، داشبورد نیروی کار را امتحان کن.',
          )}
        />
        <div className="dash-preview panel">
          <div className="spread">
            <h3 className="row">
              <LayoutDashboard size={20} />
              {t('Workforce overview', 'نمای کلی نیروی کار')}
            </h3>
            <Range value={range} set={setRange} />
          </div>
          <div className="preview-stats">
            {[
              t('AI employees', 'کارمندان هوشمند'),
              t('Tasks completed', 'کارهای تکمیل‌شده'),
              t('Hours saved (est.)', 'ساعت صرفه‌جویی تخمینی'),
              t('Efficiency', 'بهره‌وری'),
            ].map((metric, i) => (
              <div className="panel" key={i}>
                <span>{metric}</span>
                <div className="spread">
                  <b>{[n(4), n(count), n(Math.round(count * 0.123)), n([94, 91, 92][range]) + '%'][i]}</b>
                  <Sparkline index={i} />
                </div>
              </div>
            ))}
          </div>
          <div className="preview-panels">
            <div className="panel">
              <h4>{t('Workforce performance', 'عملکرد نیروی کار')}</h4>
              <Legend label={t('Tasks completed', 'کارهای تکمیل‌شده')} />
              <Chart range={range} limit={200} />
            </div>
            <div className="panel">
              <h4>{t('Digital office', 'دفتر دیجیتال')}</h4>
              {featured.map((p, i) => (
                <button key={p.id} className="spread" onClick={() => go('employee/' + p.id)}>
                  <span className="row">
                    <Avatar id={p.id} size={35} />
                    {l(p.name)}
                  </span>
                  <Pill dot tone={['working', 'working', 'attention', 'call'][i]}>
                    {i < 2
                      ? t('Working', 'در حال کار')
                      : i === 2
                        ? t('Approval', 'تأیید')
                        : t('On call', 'در تماس')}
                  </Pill>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="center">
          <Button className="large" onClick={() => go('overview')}>
            <CirclePlay size={19} />
            {t('Open full demo', 'ورود به دموی کامل')}
          </Button>
        </div>
      </div>
    </section>
  );
}
function Connect() {
  const { t, open, go } = usePlatform();
  const locks = [
    {
      icon: Fingerprint,
      title: t('Role-based access', 'دسترسی مبتنی بر نقش'),
      text: t(
        'Choose exactly which business data an employee can read.',
        'مشخص کن هر کارمند به کدام اطلاعات دسترسی داشته باشد.',
      ),
    },
    {
      icon: LockKeyhole,
      title: t('Human approval', 'تأیید انسانی'),
      text: t(
        'Keep sensitive and irreversible decisions with your team.',
        'تصمیم‌های حساس و برگشت‌ناپذیر را به مدیران بسپار.',
      ),
    },
    {
      icon: History,
      title: t('Activity history', 'تاریخچه فعالیت‌ها'),
      text: t(
        'Review a timeline of tasks, approvals and access changes.',
        'سابقه کارها، تأییدها و تغییر مجوزها را بررسی کن.',
      ),
    },
  ];
  return (
    <section className="home-width home-section connections" id="connections">
      <div className="grid-2">
        <div>
          <Intro
            caption={t('Integrations', 'یکپارچه‌سازی‌ها')}
            title={t('One team. Your existing tools.', 'یک تیم، با ابزارهای همیشگی شما')}
            description={t(
              'Explore simulated connections for your CRM, accounting software, email, databases and PBX. No credentials required.',
              'اتصال آزمایشی به نرم‌افزار حسابداری، مدیریت مشتری، ایمیل، پایگاه داده و مرکز تلفن را بدون اطلاعات ورود واقعی تجربه کن.',
            )}
          />
          <Button variant="outline" onClick={() => go('integrations')}>
            {t('Explore integrations', 'مرکز یکپارچه‌سازی')}
            <Arrow />
          </Button>
        </div>
        <div className="integration-mosaic">
          {integrations.slice(0, 12).map((s) => (
            <button
              key={s.key}
              title={s.name.en}
              aria-label={s.name.en}
              onClick={() => open({ kind: 'connect', id: s.key })}
            >
              <ServiceLogo id={s.key} />
            </button>
          ))}
        </div>
      </div>
      <div id="security">
        <Intro
          caption={t('Enterprise security', 'امنیت سازمانی')}
          title={t('You stay in control', 'کنترل همیشه در دست شماست')}
        />
        <div className="grid-3">
          {locks.map((lock, i) => {
            const Icon = lock.icon;
            return (
              <button
                className="panel lift"
                key={i}
                onClick={() =>
                  go(i === 1 ? 'tasks/approvals' : i === 2 ? 'settings/audit' : 'settings/roles')
                }
              >
                <Icon size={28} />
                <h3>{lock.title}</h3>
                <p>{lock.text}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
function FAQ() {
  const { t, l } = usePlatform();
  const [active, set] = useState(-1);
  const qa = [
    [
      bi('How is an AI employee different from a chatbot?', 'کارمند هوش مصنوعی چه تفاوتی با چت‌بات دارد؟'),
      bi(
        'Each employee has a business role, assigned responsibilities, permitted tools, an activity history and performance metrics. Conversation is just one way to assign work.',
        'هر کارمند نقش سازمانی، مسئولیت، ابزارهای مجاز، تاریخچه فعالیت و شاخص عملکرد دارد. گفت‌وگو تنها یکی از راه‌های واگذاری کار است.',
      ),
    ],
    [
      bi('Can I try a role before hiring?', 'می‌توانم پیش از استخدام، کارمند را امتحان کنم؟'),
      bi(
        'Yes. Open a profile in the marketplace and choose Preview conversation. You can also open the demo without registering.',
        'بله. پروفایل کارمند را در بازار باز و پیش‌نمایش گفت‌وگو را انتخاب کن. برای ورود به دمو هم نیازی به ثبت‌نام نیست.',
      ),
    ],
    [
      bi('Is the platform bilingual?', 'آیا کارمندان به فارسی و انگلیسی پاسخ می‌دهند؟'),
      bi(
        'Yes. Switch languages in the navigation without losing your place or your work. Both languages include conversations, reports and call samples.',
        'بله. از منوی بالا زبان را عوض کن؛ صفحه و تغییرات حفظ می‌شوند. گفت‌وگوها، گزارش‌ها و نمونه تماس‌ها به هر دو زبان در دسترس‌اند.',
      ),
    ],
    [
      bi('Can an employee make a payment?', 'آیا کارمند می‌تواند پرداخت مالی انجام دهد؟'),
      bi(
        'Sensitive requests go to a human approval queue. The demo never sends funds, deletes records or performs an external action.',
        'درخواست‌های حساس به صف تأیید انسانی می‌روند. نسخه نمایشی هیچ وجهی جابه‌جا نمی‌کند، رکوردی را حذف نمی‌کند و اقدام خارجی انجام نمی‌دهد.',
      ),
    ],
    [
      bi('Are the phone and software integrations live?', 'آیا اتصال تلفن و نرم‌افزارها واقعی است؟'),
      bi(
        'No. This is an interactive prototype. Calls, integrations, AI responses and financial data are simulations. Please use fictional details only.',
        'خیر. در این نمونه تعاملی، تماس‌ها، اتصال‌ها، پاسخ‌های هوش مصنوعی و اطلاعات مالی شبیه‌سازی شده‌اند. فقط از اطلاعات ساختگی استفاده کن.',
      ),
    ],
    [
      bi('Where is my demo saved?', 'اطلاعات دمو کجا ذخیره می‌شود؟'),
      bi(
        'Guest activity is saved in this browser. Register to start a separate sample workspace that you can return to on other devices.',
        'فعالیت مهمان در همین مرورگر ذخیره می‌شود. با ثبت‌نام، یک فضای نمونه جداگانه می‌سازی که از دستگاه‌های دیگر هم در دسترس است.',
      ),
    ],
  ];
  return (
    <section className="home-width home-section faq" id="faq">
      <Intro
        caption={t('FAQ', 'سوالات متداول')}
        title={t('Questions before you hire?', 'پیش از استخدام سوالی داری؟')}
      />
      <div>
        {qa.map(([q, a], i) => (
          <div className={active === i ? 'expanded' : ''} key={i}>
            <button
              className="spread"
              aria-expanded={active === i}
              onClick={() => set(i === active ? -1 : i)}
            >
              {l(q)}
              <Plus size={21} />
            </button>
            {active === i && <p>{l(a)}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
function Footer() {
  const { t, section, go } = usePlatform();
  const groups = [
    {
      title: t('Platform', 'پلتفرم'),
      items: [
        ['how', t('How it works', 'نحوه کار')],
        ['compare', t('Compare hiring', 'مقایسه استخدام')],
        ['preview', t('Workforce dashboard', 'داشبورد نیروی کار')],
        ['security', t('Security', 'امنیت')],
      ],
    },
    {
      title: t('Explore', 'کاوش'),
      route: true,
      items: [
        ['marketplace', t('AI employees', 'کارمندان هوشمند')],
        ['departments', t('Departments', 'دپارتمان‌ها')],
        ['integrations', t('Integrations', 'یکپارچه‌سازی‌ها')],
        ['voice', t('Voice intelligence', 'هوش صوتی')],
      ],
    },
    {
      title: t('Get started', 'شروع کنید'),
      items: [
        ['pricing', t('Plans', 'تعرفه‌ها')],
        ['faq', t('FAQ', 'سوالات متداول')],
        ['top', t('Back to top', 'بازگشت به بالا')],
      ],
    },
  ];
  return (
    <footer>
      <div className="home-width">
        <div className="footer-layout">
          <div>
            <Brand />
            <p>
              {t(
                'Hire AI employees. Build your digital workforce.',
                'کارمند هوش مصنوعی استخدام کن و نیروی کار دیجیتال خودت را بساز.',
              )}
            </p>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h4>{g.title}</h4>
              {g.items.map(([id, label]) => (
                <button key={id} onClick={() => (g.route ? go(id) : section(id))}>
                  {label}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="spread footer-bottom">
          <span dir="ltr">© 2026 AI Employee</span>
          <span>
            {t(
              'Interactive prototype · All operations simulated',
              'نمونه تعاملی · تمام عملیات شبیه‌سازی شده‌اند',
            )}
          </span>
          <Language />
        </div>
      </div>
    </footer>
  );
}
export function Landing() {
  const { t } = usePlatform();
  return (
    <div className="landing">
      <Header />
      <main>
        <Hero />
        <LogoStrip />
        <How />
        <Explore />
        <Compare />
        <Preview />
        <Connect />
        <section className="tint home-section" id="pricing">
          <div className="home-width">
            <Intro
              caption={t('Pricing plans', 'تعرفه‌ها')}
              title={t('Choose the size of your workforce', 'متناسب با اندازه تیم خودت انتخاب کن')}
            />
            <Pricing />
          </div>
        </section>
        <FAQ />
        <section className="home-width final-cta">
          <div className="eyebrow">
            <i className="dot signature" />
            {t('Your digital workforce', 'نیروی کار دیجیتال شما')}
          </div>
          <h2>
            {t('Your next employee is ', 'کارمند بعدی شما ')}
            <em>{t('AI.', 'هوش مصنوعی است.')}</em>
          </h2>
          <Actions />
        </section>
      </main>
      <Footer />
    </div>
  );
}
