'use client';
import { useId, useState } from 'react';
import { type LucideIcon } from 'lucide-react';
import { usePlatform } from './platform';
import { bi, type Text } from '@/lib/catalog';

export function Sparkline({ index = 0, color = 'var(--violet-lit)' }: { index?: number; color?: string }) {
  const id = useId();
  const ys = [22, 19, 21, 15, 19, 13, 14, 8, 15, 10, 13, 6, 9, 4];
  const coords = ys
    .map((y, i) => `${i * 7} ${Math.min(24, y + Math.sin(index * 23 + i * index) * 4)}`)
    .join(' L');
  return (
    <svg className="spark" viewBox="0 0 91 28" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M${coords} V28 H0Z`} fill={`url(#${id})`} />
      <path
        d={'M' + coords}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Metric({
  title,
  value,
  icon: Icon,
  trend,
  index = 0,
  action,
  tone = '',
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  index?: number;
  action?: () => void;
  tone?: string;
}) {
  const content = (
    <>
      <div className="row">
        <Icon size={17} />
        <span>{title}</span>
      </div>
      <div className="spread">
        <strong>{value}</strong>
        <Sparkline index={index} color={tone || undefined} />
      </div>
      {trend && <small>{trend}</small>}
    </>
  );
  return action ? (
    <button className="panel metric clickable" onClick={action}>
      {content}
    </button>
  ) : (
    <div className="panel metric">{content}</div>
  );
}
export const ranges = [
  bi('Last 7 days', '۷ روز اخیر'),
  bi('Last 30 days', '۳۰ روز اخیر'),
  bi('Last 90 days', '۹۰ روز اخیر'),
];
export function Range({ value, set }: { value: number; set: (v: number) => void }) {
  const { l, t } = usePlatform();
  return (
    <select
      className="range"
      aria-label={t('Date range', 'بازه زمانی')}
      value={value}
      onChange={(e) => set(+e.target.value)}
    >
      {ranges.map((r, i) => (
        <option key={i} value={i}>
          {l(r)}
        </option>
      ))}
    </select>
  );
}
const values = [
  [22, 35, 29, 52, 44, 58, 48, 70, 68, 79, 62, 73, 88, 84],
  [13, 34, 32, 43, 36, 56, 67, 51, 59, 49, 73, 68, 86, 94],
  [12, 21, 27, 20, 32, 25, 58, 47, 72, 63, 81, 74, 69, 89],
];
function curve(pts: number[][]) {
  return pts.reduce((d, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1],
      c = (x + px) / 2;
    return d + `C${c} ${py},${c} ${y},${x} ${y}`;
  }, '');
}
export function Chart({
  range = 0,
  series = 0,
  label,
  compare = true,
  limit = 100,
  seed = 0,
}: {
  range?: number;
  series?: number;
  label?: string;
  compare?: boolean;
  limit?: number;
  seed?: number;
}) {
  const { t, n, fa } = usePlatform();
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  const raw = values[(range + series) % 3].map((v, i) =>
    Math.min(98, Math.max(2, Math.round(v + Math.sin((i + 3) * (seed + series)) * 12))),
  );
  const pts = raw.map((v, i) => [i * 40, 200 - v * 2]);
  const prev = raw.map((v, i) => [i * 40, Math.min(198, 198 - v * 1.35 + 14 * Math.sin(i * 3))]);
  const axis = fa
    ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
    : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const ticks =
    range === 0
      ? axis
      : [0, 1, 2, 3, 4, 5, 6].map((i) =>
          i === 6 ? t('Now', 'حالا') : '−' + n((6 - i) * (range === 1 ? 5 : 15)),
        );
  return (
    <div className="chart" dir="ltr">
      <div className="y-axis">
        {[4, 3, 2, 1, 0].map((i) => (
          <span key={i}>{n((i * limit) / 4)}</span>
        ))}
      </div>
      <div className="chart-body" onMouseLeave={() => setActive(null)}>
        <svg aria-hidden="true" viewBox="0 0 520 200" preserveAspectRatio="none">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="var(--violet)" stopOpacity=".42" />
              <stop offset="100%" stopColor="var(--violet)" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 ${i * 50}H520`} stroke="#b9bac724" strokeDasharray="4 5" />
          ))}
          {compare && (
            <path
              d={curve(prev)}
              stroke="var(--ice)"
              strokeOpacity=".74"
              strokeDasharray="5 5"
              strokeWidth="1.6"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <path d={curve(pts) + 'V200H0Z'} fill={`url(#${id})`} />
          <path
            d={curve(pts)}
            stroke="var(--violet-lit)"
            strokeWidth="2.6"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
        </svg>
        {raw.map((v, i) => (
          <button
            type="button"
            key={i}
            aria-label={`${ticks[Math.floor(i / 2)]}: ${n((v * limit) / 100)}`}
            onClick={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onPointerMove={() => setActive(i)}
            style={{ left: `${(i / 13) * 100}%` }}
          >
            {active === i && (
              <>
                <i style={{ top: 100 - v + '%' }} />
                <span
                  dir={fa ? 'rtl' : 'ltr'}
                  className={i > 9 ? 'end' : i < 3 ? 'start' : ''}
                  style={{ top: 100 - v + '%' }}
                >
                  {label ?? t('Tasks', 'کارها')}: <b>{n((v * limit) / 100)}</b>
                </span>
              </>
            )}
          </button>
        ))}
        <div className="x-axis">
          {ticks.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Legend({ label }: { label: string }) {
  const { t } = usePlatform();
  return (
    <div className="legend row">
      <span>
        <i />
        {label}
      </span>
      <span>
        <i />
        {t('Previous period', 'دوره قبل')}
      </span>
    </div>
  );
}
export function Bars({
  items,
}: {
  items: { label: Text; value: number; max?: number; unit?: string; action?: () => void }[];
}) {
  const { n, l } = usePlatform();
  return (
    <div className="bars">
      {items.map((item, i) => {
        const content = (
          <>
            <div className="spread">
              <span>{l(item.label)}</span>
              <strong>
                {n(item.value, 1)}
                {item.unit}
              </strong>
            </div>
            <div className="track">
              <i style={{ width: Math.min(100, (item.value / (item.max || 100)) * 100) + '%' }} />
            </div>
          </>
        );
        return item.action ? (
          <button key={i} onClick={item.action}>
            {content}
          </button>
        ) : (
          <div key={i}>{content}</div>
        );
      })}
    </div>
  );
}
