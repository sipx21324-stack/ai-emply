'use client';
import { useState } from 'react';
import {
  Activity,
  BadgeDollarSign,
  Boxes,
  ChartNoAxesCombined,
  CircleCheckBig,
  Clock3,
  Download,
  FileBarChart2,
  Headset,
  Target,
  TrendingUp,
  UsersRound,
} from 'lucide-react';
import { bi, departments, getPerson } from '@/lib/catalog';
import { doneCount, nameOf, type Staff } from '@/lib/workspace';
import { usePlatform } from './platform';
import { Bars, Chart, Legend, Metric, Range, ranges } from './charts';
import { Arrow, Avatar, Button, DemoNote, Heading, PanelHead, Pill, Tabs } from './ui';

export function exportCSV(file: string, data: string[][]) {
  const content = data
    .map((row) =>
      row.map((cell) => `"${/^[=+\-@\t\r]/.test(cell) ? "'" : ''}${cell.replaceAll('"', '""')}"`).join(','),
    )
    .join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', content], { type: 'text/csv;charset=utf-8' }));
  link.download = file + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function PersonalReport({ staff }: { staff: Staff }) {
  const { w, l, t, n } = usePlatform();
  const [range, setRange] = useState(0);
  const p = getPerson(staff.person);
  const completed = doneCount(staff, w);
  const count = Math.round(completed * [1, 4.15, 12.4][range]);
  const performance = count ? 96 - ((p.id + range) % 6) : 0;
  const data = [
    { icon: CircleCheckBig, title: t('Tasks completed', 'کارهای تکمیل‌شده'), value: n(count) },
    {
      icon: Clock3,
      title: t('Time saved (est.)', 'زمان ذخیره‌شده تخمینی'),
      value: n(count * 0.123, 1) + t(' h', ' ساعت'),
    },
    {
      icon: Target,
      title: t('Quality score', 'امتیاز کیفیت'),
      value: count ? n(performance) + '/100' : '—',
    },
  ];
  const report = () =>
    exportCSV('employee-demo', [
      [l(nameOf(staff)), l(ranges[range])],
      ...data.map((d) => [d.title, d.value]),
      [l(p.result)],
    ]);
  return (
    <div className="stack">
      <div className="spread">
        <Range value={range} set={setRange} />
        <Button variant="outline" onClick={report}>
          <Download size={16} />
          {t('Export CSV', 'خروجی CSV')}
        </Button>
      </div>
      <div className="grid-3">
        {data.map((item, i) => (
          <Metric key={i} {...item} index={i + 1} />
        ))}
      </div>
      <div className="split-2">
        <section className="panel">
          <PanelHead title={t('Productivity', 'بهره‌وری')} icon={TrendingUp} />
          {count ? (
            <>
              <Legend label={t('Tasks', 'کارها')} />
              <Chart seed={p.id} range={range} limit={Math.ceil(count / 40) * 8} />
            </>
          ) : (
            <DemoNote>
              {t(
                'Complete the first task to start tracking performance.',
                'با تکمیل اولین کار، گزارش عملکرد آغاز می‌شود.',
              )}
            </DemoNote>
          )}
        </section>
        <section className="panel">
          <PanelHead title={t('Sample report', 'گزارش نمونه')} icon={FileBarChart2} />
          <div className="stack">
            <h4>{l(p.duties[0])}</h4>
            <p>{l(p.result)}</p>
            <hr />
            <h4>{t('Performance indicators', 'شاخص‌های عملکرد')}</h4>
            {departments[p.dept].kpi.map((metric) => (
              <span key={metric.en} className="row muted">
                <Target size={16} />
                {l(metric)}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
const reportsData = [
  {
    title: bi('Call center', 'مرکز تماس'),
    metric: bi('Answered calls', 'تماس پاسخ‌داده‌شده'),
    icon: Headset,
    items: [
      bi('Answered', 'پاسخ داده‌شده'),
      bi('Handled by AI', 'مدیریت‌شده با هوش مصنوعی'),
      bi('Transferred', 'انتقال به کارشناس'),
      bi('Missed', 'از دست رفته'),
    ],
    data: [1142, 867, 275, 62],
    unit: '',
    link: 'voice',
  },
  {
    title: bi('Sales conversion', 'تبدیل فروش'),
    metric: bi('Qualified leads', 'سرنخ‌های معتبر'),
    icon: TrendingUp,
    items: [
      bi('Leads', 'سرنخ‌ها'),
      bi('Qualified', 'واجد شرایط'),
      bi('Proposals', 'پیشنهادها'),
      bi('Won', 'فروش موفق'),
    ],
    data: [256, 142, 98, 64],
    unit: '',
    link: 'crm/pipeline',
  },
  {
    title: bi('Inventory alerts', 'هشدارهای انبار'),
    metric: bi('Low stock', 'موجودی کم'),
    icon: Boxes,
    items: [
      bi('USB hubs · units left', 'هاب · موجودی'),
      bi('Cables · units left', 'کابل · موجودی'),
      bi('Adapters · units left', 'مبدل · موجودی'),
      bi('Open alerts', 'هشدار باز'),
    ],
    data: [4, 7, 2, 3],
    unit: '',
    link: 'employee/1',
  },
  {
    title: bi('Financial report', 'گزارش مالی'),
    metric: bi('Revenue · USD', 'درآمد · دلار'),
    icon: BadgeDollarSign,
    items: [
      bi('Revenue', 'درآمد'),
      bi('Operating costs', 'هزینه‌های عملیاتی'),
      bi('Net result', 'نتیجه خالص'),
      bi('Receivables', 'مطالبات'),
    ],
    data: [84250, 54800, 29450, 12500],
    unit: '$',
    link: 'employee/0',
  },
];
export function Analytics({ reports = false }: { reports?: boolean }) {
  const { w, t, l, n, go } = usePlatform();
  const [range, setRange] = useState(0);
  const [tab, setTab] = useState(0);
  const [employee, setEmployee] = useState('all');
  const factor = [1, 4.06, 12.23][range];
  const subject = w.team.find((s) => s.uid === employee);
  const rows = w.team
    .map((staff) => {
      const p = getPerson(staff.person);
      const count = Math.round(doneCount(staff, w) * factor);
      return { staff, count, score: count ? 96 - ((p.id + range) % 6) : 0, dept: p.dept };
    })
    .filter((r) => !subject || r.staff.uid === employee);
  const total = rows.reduce((a, b) => a + b.count, 0);
  const efficiency = total ? Math.round(rows.reduce((sum, r) => sum + r.count * r.score, 0) / total) : 0;
  const metrics = [
    { title: t('Completed tasks', 'کارهای تکمیل‌شده'), value: n(total), icon: CircleCheckBig },
    { title: t('Operational efficiency', 'بهره‌وری عملیاتی'), value: n(efficiency) + '%', icon: Activity },
    {
      title: t('Hours saved (est.)', 'ساعت ذخیره‌شده تخمینی'),
      value: n(Math.round(total * 0.123)),
      icon: Clock3,
    },
    { title: t('Sales conversion', 'نرخ تبدیل فروش'), value: n([25, 23, 26][range]) + '%', icon: Target },
  ];
  const report = reportsData[tab];
  const values = report.data.map((v, i) =>
    Math.round(v * (tab === 2 ? 1 : factor) * (tab === 1 && i === 3 ? [1, 0.92, 1.04][range] : 1)),
  );
  const reportValue = (num: number) => report.unit + n(num);
  const save = () => {
    const data = reports
      ? [
          [l(report.title), l(ranges[range])],
          ...report.items.map((label, i) => [l(label), reportValue(values[i])]),
        ]
      : [
          [
            t('Employee', 'کارمند'),
            t('Department', 'دپارتمان'),
            metrics[0].title,
            metrics[1].title,
            metrics[2].title,
          ],
          ...rows.map((r) => [
            l(nameOf(r.staff)),
            l(departments[r.dept].name),
            n(r.count),
            n(r.score) + '%',
            n(r.count * 0.123, 1),
          ]),
        ];
    exportCSV(reports ? 'business-report-demo' : 'workforce-demo', [
      [t('Simulated data', 'داده‌های شبیه‌سازی‌شده'), l(ranges[range])],
      ...data,
    ]);
  };
  const totals = departments
    .map((d, i) => ({
      label: d.name,
      value: rows.filter((r) => r.dept === i).reduce((x, r) => x + r.count, 0),
      action: () => go('team/' + i),
    }))
    .filter((_, i) => rows.some((r) => r.dept === i));
  return (
    <>
      <Heading
        title={
          reports
            ? t('Reports & analytics', 'گزارش‌ها و تحلیل')
            : t('Workforce performance', 'عملکرد نیروی کار')
        }
        sub={t(
          'Illustrative metrics · Not live operational data',
          'شاخص‌های نمایشی · داده‌های عملیاتی واقعی نیستند',
        )}
        action={
          <>
            <Range value={range} set={setRange} />
            <Button variant="outline" onClick={save}>
              <Download size={16} />
              {t('Export CSV', 'خروجی CSV')}
            </Button>
          </>
        }
      />
      {reports && <Tabs value={tab} set={setTab} items={reportsData.map((d) => d.title)} />}
      <div className="stack loose">
        <div className="grid-4">
          {metrics.map((metric, i) => (
            <Metric {...metric} index={i + 1} key={i} tone={i === 1 ? 'var(--ice)' : undefined} />
          ))}
        </div>
        <div className="split-2">
          <section className="panel">
            <PanelHead
              title={reports ? l(report.title) : t('Employee productivity', 'بهره‌وری کارمندان')}
              icon={ChartNoAxesCombined}
              action={
                !reports ? (
                  <select
                    className="range"
                    aria-label={t('Employee', 'کارمند')}
                    value={employee}
                    onChange={(e) => setEmployee(e.target.value)}
                  >
                    <option value="all">{t('All employees', 'همه کارمندان')}</option>
                    {w.team.map((s) => (
                      <option value={s.uid} key={s.uid}>
                        {l(nameOf(s))}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Pill>{l(ranges[range])}</Pill>
                )
              }
            />
            <Legend label={reports ? l(report.metric) : metrics[0].title} />
            {total || reports ? (
              <Chart
                range={range}
                series={reports ? tab + 1 : 0}
                label={reports ? l(report.metric) : undefined}
                seed={subject?.person ?? 0}
                limit={reports ? [240, 40, 16, 18000][tab] * [1, 2, 5][range] : Math.ceil(total / 168) * 32}
              />
            ) : (
              <div className="empty">{t('No completed tasks yet.', 'هنوز کاری تکمیل نشده است.')}</div>
            )}
          </section>
          <section className="panel">
            <PanelHead
              title={
                reports ? t('Key figures', 'شاخص‌های اصلی') : t('Tasks by department', 'کارهای هر دپارتمان')
              }
              icon={reports ? report.icon : UsersRound}
            />
            {reports ? (
              <>
                <div className="row-options summary-data">
                  {report.items.map((item, i) => (
                    <div className="spread" key={i}>
                      <span>{l(item)}</span>
                      <strong dir="ltr">{reportValue(values[i])}</strong>
                    </div>
                  ))}
                </div>
                <Button variant="text" onClick={() => go(report.link)}>
                  {t('Open related workspace', 'فضای کاری مرتبط')}
                  <Arrow size={16} />
                </Button>
              </>
            ) : (
              <Bars
                items={totals.map((a) => ({ ...a, max: Math.max(...totals.map((b) => b.value), 1) }))}
              />
            )}
          </section>
        </div>
        {reports ? (
          <>
            <DemoNote>
              {t(
                'Reports use fictional company records. They are not financial advice, forecasts or verified business outcomes.',
                'گزارش‌ها بر اساس داده‌های ساختگی شرکت نمونه‌اند و توصیه مالی، پیش‌بینی یا نتیجه واقعی کسب‌وکار نیستند.',
              )}
            </DemoNote>
            <Button variant="text" onClick={() => go('performance')}>
              {t('View employee performance', 'مشاهده عملکرد کارمندان')}
              <Arrow size={16} />
            </Button>
          </>
        ) : (
          <section className="panel">
            <PanelHead
              title={t('Performance by employee', 'عملکرد به تفکیک کارمند')}
              icon={ChartNoAxesCombined}
              action={
                <Button variant="text" onClick={() => go('reports')}>
                  {t('Reports', 'گزارش‌ها')}
                  <Arrow size={15} />
                </Button>
              }
            />
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      t('Employee', 'کارمند'),
                      t('Department', 'دپارتمان'),
                      t('Tasks completed', 'کار تکمیل‌شده'),
                      t('Time saved (est.)', 'زمان ذخیره‌شده تخمینی'),
                      t('Quality score', 'امتیاز کیفیت'),
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ staff, count, score, dept }) => (
                    <tr key={staff.uid}>
                      <td>
                        <button className="row" onClick={() => go('employee/' + staff.uid + '/reports')}>
                          <Avatar id={staff.person} size={32} />
                          {l(nameOf(staff))}
                          <Arrow size={14} chevron />
                        </button>
                      </td>
                      <td>{l(departments[dept].name)}</td>
                      <td>{n(count)}</td>
                      <td>
                        {n(count * 0.123, 1)} {t('h', 'ساعت')}
                      </td>
                      <td>
                        <Pill tone="success">{score ? n(score) + '/100' : '—'}</Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
