'use client';
import { ArrowUpRight, MessageCircleMore, Plus, UserRound } from 'lucide-react';
import { departments, employees, type Person } from '@/lib/catalog';
import { usePlatform } from './platform';
import { Arrow, Avatar, Button, deptIcons, IconButton, Pill } from './ui';

export function PersonCard({ p, compact = false }: { p: Person; compact?: boolean }) {
  const { t, l, open, can } = usePlatform();
  const profile = () => open({ kind: 'profile', person: p.id });
  return (
    <article className={'panel person-card lift ' + (compact ? 'public-card' : '')}>
      <div className="spread">
        <button className="row" onClick={profile}>
          <Avatar id={p.id} size={compact ? 60 : 54} />
          <span className="stack">
            <strong>{l(p.name)}</strong>
            <small>{l(p.title)}</small>
          </span>
        </button>
        {compact ? (
          <IconButton label={t('View profile', 'مشاهده پروفایل')} icon={ArrowUpRight} onClick={profile} />
        ) : (
          <Pill>{l(departments[p.dept].name)}</Pill>
        )}
      </div>
      <p>{l(p.about)}</p>
      <div className="row wrap skill-list">
        {p.skills.map((s) => (
          <Pill key={s.en}>{l(s)}</Pill>
        ))}
      </div>
      {compact ? (
        <div className="spread">
          <Button variant="text" onClick={profile}>
            {t('View profile', 'مشاهده پروفایل')}
            <Arrow size={16} />
          </Button>
          <IconButton
            icon={MessageCircleMore}
            label={t('Preview conversation', 'پیش‌نمایش گفت‌وگو')}
            onClick={() => open({ kind: 'preview', person: p.id })}
          />
        </div>
      ) : (
        <div className="row">
          <Button className="grow" variant="outline" onClick={profile}>
            <UserRound size={16} />
            {t('View profile', 'مشاهده پروفایل')}
          </Button>
          <Button
            className="grow"
            disabled={!can('hire')}
            onClick={() => open({ kind: 'hire', person: p.id })}
          >
            <Plus size={16} />
            {t('Hire', 'استخدام')}
          </Button>
        </div>
      )}
    </article>
  );
}
export function DepartmentGrid() {
  const { go, l, n, t } = usePlatform();
  return (
    <div className="grid-4 department-grid">
      {departments.map((dept, i) => {
        const Icon = deptIcons[i];
        return (
          <button key={i} className="panel lift row" onClick={() => go('marketplace/' + i)}>
            <span className="tile-icon">
              <Icon size={21} />
            </span>
            <div className="grow">
              <h4>{l(dept.name)}</h4>
              <small>
                {n(employees.filter((p) => p.dept === i).length)} {t('roles', 'موقعیت شغلی')}
              </small>
            </div>
            <Arrow chevron size={17} />
          </button>
        );
      })}
    </div>
  );
}
