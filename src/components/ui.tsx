'use client';
import Image from 'next/image';
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
  type PointerEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Globe2,
  X,
  Search,
  Languages,
  Check,
  Inbox,
  CircleAlert,
  type LucideIcon,
  Calculator,
  Landmark,
  Boxes,
  ChartNoAxesCombined,
  Headset,
  UsersRound,
  Megaphone,
  PhoneCall,
  ShieldCheck,
  Plus,
  LockKeyhole,
} from 'lucide-react';
import { usePlatform } from './platform';
import { featured, type Text } from '@/lib/catalog';
import { nameOf, staffStatus, statusLabels, type Staff } from '@/lib/workspace';

export const deptIcons = [
  Calculator,
  Landmark,
  Boxes,
  ChartNoAxesCombined,
  Headset,
  UsersRound,
  Megaphone,
  PhoneCall,
];
export function Brand() {
  const { go } = usePlatform();
  const sheen = useId();
  return (
    <button dir="ltr" className="brand" onClick={() => go('home')} aria-label="AI Employee">
      <svg viewBox="0 0 50 42" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={sheen} x1="0" y1="0" x2=".2" y2="1">
            <stop stopColor="var(--violet-soft)" />
            <stop offset=".56" stopColor="var(--violet)" />
            <stop offset="1" stopColor="var(--violet-deep)" />
          </linearGradient>
        </defs>
        <path d="M0 40 19 2h11L11 40z" fill={`url(#${sheen})`} />
        <path d="m16.5 40 10.3-20.5 5.4 11L27.5 40z" fill="var(--ice)" />
        <path d="M37.5 40 29 23l5.6-11L49 40z" fill={`url(#${sheen})`} />
      </svg>
      <span>AI Employee</span>
    </button>
  );
}
export function Language({ long = false }: { long?: boolean }) {
  const { fa, switchLang, t } = usePlatform();
  return (
    <button
      className="language"
      dir="ltr"
      onClick={switchLang}
      aria-label={fa ? 'Switch to English' : 'تغییر زبان به فارسی'}
      title={t('Switch to Persian', 'تغییر زبان به انگلیسی')}
    >
      <Globe2 size={18} />
      <span>{fa ? (long ? 'English' : 'EN') : 'فارسی'}</span>
    </button>
  );
}
export function Arrow({
  back = false,
  size = 19,
  chevron = false,
}: {
  back?: boolean;
  size?: number;
  chevron?: boolean;
}) {
  const { fa } = usePlatform();
  const I = chevron ? (fa !== back ? ChevronLeft : ChevronRight) : fa !== back ? ArrowLeft : ArrowRight;
  return <I size={size} />;
}
export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'subtle' | 'text' | 'danger';
}) {
  return (
    <button type="button" className={`btn ${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}
export function HireButton({
  dept,
  person,
  label = false,
}: {
  dept?: number;
  person?: number;
  label?: boolean;
}) {
  const { t, open, can } = usePlatform();
  return (
    <Button onClick={() => open({ kind: 'hire', dept, person })} disabled={!can('hire')}>
      <Plus size={18} />
      {label ? t('Hire employee', 'استخدام کارمند') : t('Hire AI employee', 'استخدام کارمند هوشمند')}
    </Button>
  );
}
export function IconButton({
  icon: Icon,
  label,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { icon: LucideIcon; label: string }) {
  return (
    <button aria-label={label} title={label} {...props} className={'icon-btn ' + (props.className || '')}>
      <Icon size={19} />
    </button>
  );
}
export function Avatar({
  id,
  size = 46,
  className = '',
  status,
}: {
  id: number;
  size?: number;
  className?: string;
  status?: string;
}) {
  return (
    <span className={`avatar ${className}`} style={{ width: size, height: size }}>
      <Image unoptimized src={`/portraits/${id}.webp`} width={size} height={size} alt="" />
      {status && <i className={'dot ' + status} />}
    </span>
  );
}
export function Pill({
  children,
  tone = '',
  dot = false,
}: {
  children: ReactNode;
  tone?: string;
  dot?: boolean;
}) {
  return (
    <span className={'pill ' + tone}>
      {dot && <i className={'dot ' + tone} />}
      {children}
    </span>
  );
}
export function Status({ staff }: { staff: Staff }) {
  const { w, l } = usePlatform();
  const status = staffStatus(staff, w);
  return (
    <Pill tone={status} dot>
      {l(statusLabels[status])}
    </Pill>
  );
}
export function DemoNote({ children, small = false }: { children?: ReactNode; small?: boolean }) {
  const { t } = usePlatform();
  return (
    <div className={'demo-note ' + (small ? 'small' : '')}>
      <CircleAlert size={16} />
      <span>
        {children ??
          t(
            'Demo only. All data, integrations and AI actions are simulated.',
            'محیط نمایشی است. داده‌ها، اتصال‌ها و اقدامات هوش مصنوعی شبیه‌سازی شده‌اند.',
          )}
      </span>
    </div>
  );
}
export function Guard() {
  const { t } = usePlatform();
  return (
    <div className="guard">
      <ShieldCheck size={21} />
      <span>
        {t(
          'Sensitive actions always require human approval. Payments, deletions and irreversible actions are never executed in this demo.',
          'اقدامات حساس همیشه به تأیید انسان نیاز دارند. پرداخت، حذف و اقدامات برگشت‌ناپذیر در دمو هرگز اجرا نمی‌شوند.',
        )}
      </span>
      <LockKeyhole size={16} />
    </div>
  );
}
export function Modal({
  title,
  subtitle,
  children,
  wide = false,
  footer,
  onClose,
  className = '',
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
  footer?: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const { open, t } = usePlatform();
  const id = useId();
  const close = () => (onClose ? onClose() : open(null));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      prev?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') {
          const items = box.current?.querySelectorAll<HTMLElement>(
            'button:enabled,input:enabled,select:enabled,textarea:enabled,[tabindex="0"]',
          );
          if (!items?.length) return;
          const first = items[0],
            last = items[items.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
    >
      <div
        tabIndex={-1}
        ref={box}
        role="dialog"
        aria-labelledby={id}
        aria-modal="true"
        className={`modal ${wide ? 'wide' : ''} ${className}`}
      >
        <div className="modal-top">
          <div>
            <h2 id={id}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="row">
            <Language />
            <IconButton icon={X} label={t('Close', 'بستن')} onClick={close} />
          </div>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function SearchField({
  value,
  set,
  placeholder,
}: {
  value: string;
  set: (value: string) => void;
  placeholder?: string;
}) {
  const { t } = usePlatform();
  const label = placeholder ?? t('Search', 'جست‌وجو');
  return (
    <div className="search-field">
      <Search size={18} />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={label}
      />
    </div>
  );
}
export function Toggle({
  on,
  change,
  label,
  disabled = false,
}: {
  on: boolean;
  change: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="toggle"
      disabled={disabled}
      onClick={change}
    >
      <i />
    </button>
  );
}
export function Choice({
  on,
  change,
  children,
  disabled = false,
}: {
  on: boolean;
  change: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      className={'choice ' + (on ? 'selected' : '')}
      disabled={disabled}
      onClick={change}
    >
      <i>{on && <Check size={13} strokeWidth={3} />}</i>
      {children}
    </button>
  );
}
export function Tabs({
  items,
  value,
  set,
  style = 'lines',
}: {
  items: Text[];
  value: number;
  set: (i: number) => void;
  style?: 'lines' | 'segment' | 'chips';
}) {
  const { l, lang } = usePlatform();
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Scroll the tabs, not the page, and allow the browser to apply the new direction first.
    const frame = requestAnimationFrame(() => {
      const parent = strip.current;
      const selected = parent?.children[value];
      if (!parent || !selected || parent.scrollWidth <= parent.clientWidth) return;
      const bounds = parent.getBoundingClientRect();
      const active = selected.getBoundingClientRect();
      if (active.left < bounds.left) parent.scrollLeft += active.left - bounds.left - 12;
      if (active.right > bounds.right) parent.scrollLeft += active.right - bounds.right + 12;
    });
    return () => cancelAnimationFrame(frame);
  }, [lang, value]);
  return (
    <div ref={strip} className={'tabs ' + style}>
      {items.map((text, i) => (
        <button
          type="button"
          key={i}
          onClick={() => set(i)}
          aria-pressed={i === value}
          className={i === value ? 'active' : ''}
        >
          {l(text)}
        </button>
      ))}
    </div>
  );
}
export function Empty({
  children,
  action,
  icon: Icon = Inbox,
}: {
  children: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="empty">
      <Icon size={30} />
      <p>{children}</p>
      {action}
    </div>
  );
}
export function Heading({ title, sub, action }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="page-head spread">
      <div>
        <h1>{title}</h1>
        {sub && <div className="muted">{sub}</div>}
      </div>
      {action && <div className="row wrap">{action}</div>}
    </div>
  );
}
export function PanelHead({
  title,
  icon: Icon,
  action,
}: {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="panel-head spread">
      <h3>
        {Icon && <Icon size={19} />}
        {title}
      </h3>
      {action}
    </div>
  );
}
export function BothLanguages() {
  const { t } = usePlatform();
  return (
    <span className="row muted">
      <Languages size={17} />
      {t('Persian & English', 'فارسی و انگلیسی')}
    </span>
  );
}
export function Office({ consoleMode = false }: { consoleMode?: boolean }) {
  const { t, l, open, go, w } = usePlatform();
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || consoleMode) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.x) / r.width;
    const y = (e.clientY - r.y) / r.height;
    el.style.setProperty('--tilt-x', (0.5 - y) * 5 + 'deg');
    el.style.setProperty('--tilt-y', (x - 0.5) * 6 + 'deg');
    el.style.setProperty('--reflection-x', `${x * 100}%`);
    el.style.setProperty('--reflection-y', `${y * 100}%`);
  }
  return (
    <div
      className={'office ' + (consoleMode ? 'compact' : '')}
      onPointerMove={tilt}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--tilt-x');
        e.currentTarget.style.removeProperty('--tilt-y');
      }}
    >
      <div className="office-plane">
        <Image
          unoptimized
          className="office-art"
          loading={consoleMode ? 'lazy' : 'eager'}
          fetchPriority={consoleMode ? 'auto' : 'high'}
          draggable={false}
          width={1448}
          height={1086}
          src="/art/office.webp"
          alt={t('Four AI employees at work in a digital office', 'چهار کارمند هوشمند در دفتر کار دیجیتال')}
        />
        <span className="cube-glow" />
        <span className="cube-pulse" />
        <svg className="circuit" viewBox="0 0 1448 1086" aria-hidden="true">
          <path d="M684 447L538 382 492 402M774 447L911 383 952 400M675 532L581 580 531 554M776 532L877 582 919 558" />
          {/* Specular light follows the existing glass and beveled floor edges. */}
          <path className="glass-light" pathLength="100" d="M618 288L727 233 835 288 726 345 618 288" />
          <path className="rim-light" pathLength="100" d="M26 450L712 1002 1421 473" />
        </svg>
        {featured.map((p, i) => {
          const s = w.team[i];
          const key = i === 1 ? 2 : i === 2 ? 1 : i;
          const status = consoleMode ? staffStatus(s, w) : 'working';
          return (
            <div key={p.id} className={`person-marker marker-${key}`}>
              <span className="pin" />
              <button
                onClick={() =>
                  consoleMode ? go('employee/' + s.uid) : open({ kind: 'profile', person: p.id })
                }
              >
                <Avatar id={p.id} size={39} status={status} />
                <span>
                  <strong>{l(consoleMode ? nameOf(s) : p.name)}</strong>
                  <small>{l(consoleMode ? statusLabels[status] : p.role)}</small>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
