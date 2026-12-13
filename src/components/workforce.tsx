'use client';
import { useState } from 'react';
import { Building2, LayoutGrid, MessageCircleMore, Plus, SearchX, UsersRound } from 'lucide-react';
import { departments, employees, getPerson, bi, type Text } from '@/lib/catalog';
import { doneCount, nameOf, staffStatus } from '@/lib/workspace';
import { usePlatform } from './platform';
import {
  Arrow,
  Avatar,
  Button,
  deptIcons,
  Empty,
  Heading,
  HireButton,
  IconButton,
  PanelHead,
  SearchField,
  Status,
  Tabs,
} from './ui';
import { PersonCard } from './people-cards';

const categories = [bi('All departments', 'همه دپارتمان‌ها'), ...departments.map((d) => d.name)];
const match = (strings: Text[], term: string) =>
  strings.some((text) => (text.en + ' ' + text.fa).toLowerCase().includes(term.trim().toLowerCase()));
function DeptFilters({ index, set }: { index: number; set: (i: number) => void }) {
  const { l, n } = usePlatform();
  return (
    <div className="dept-filters">
      {categories.map((d, i) => {
        const Icon = i === 0 ? LayoutGrid : deptIcons[i - 1];
        return (
          <button className={index === i ? 'active' : ''} key={i} onClick={() => set(i)}>
            <Icon size={16} />
            {l(d)}
            <span>{n(i === 0 ? employees.length : employees.filter((p) => p.dept === i - 1).length)}</span>
          </button>
        );
      })}
    </div>
  );
}
export function Marketplace() {
  const { t, n, path, l } = usePlatform();
  const [index, setIndex] = useState(path[1] && departments[+path[1]] ? +path[1] + 1 : 0);
  const [term, setTerm] = useState('');
  const [sorted, setSorted] = useState('role');
  const members = employees.filter(
    (p) =>
      (!index || p.dept === index - 1) &&
      match([p.name, p.title, p.role, p.about, departments[p.dept].name, ...p.skills], term),
  );
  if (sorted === 'name') members.sort((a, b) => l(a.name).localeCompare(l(b.name)));
  return (
    <>
      <Heading
        title={t('Employee marketplace', 'بازار کارمندان هوشمند')}
        sub={t(
          'Find an AI employee by role, skill or department.',
          'کارمند مناسب را بر اساس نقش، مهارت یا دپارتمان پیدا کنید.',
        )}
        action={<HireButton dept={index ? index - 1 : undefined} />}
      />
      <div className="market-layout">
        <aside className="panel market-rail">
          <PanelHead title={t('Departments', 'دپارتمان‌ها')} icon={Building2} />
          <DeptFilters index={index} set={setIndex} />
        </aside>
        <div className="stack">
          <div className="spread wrap">
            <SearchField
              placeholder={t('Search names, roles or skills', 'جست‌وجوی نام، نقش یا مهارت')}
              value={term}
              set={setTerm}
            />
            <select
              className="range"
              aria-label={t('Sort by', 'مرتب‌سازی')}
              value={sorted}
              onChange={(e) => setSorted(e.target.value)}
            >
              <option value="role">{t('By department', 'بر اساس واحد')}</option>
              <option value="name">{t('By name', 'بر اساس نام')}</option>
            </select>
          </div>
          <div className="row result-count">
            <b>{l(categories[index])}</b>
            <span>
              {n(members.length)} {t('employees', 'کارمند')}
            </span>
          </div>
          {members.length ? (
            <div className="market-cards">
              {members.map((p) => (
                <PersonCard p={p} key={p.id} />
              ))}
            </div>
          ) : (
            <Empty
              icon={SearchX}
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setIndex(0);
                    setTerm('');
                  }}
                >
                  {t('Clear filters', 'حذف فیلترها')}
                </Button>
              }
            >
              {t('No matching employees.', 'کارمندی با این ویژگی‌ها پیدا نشد.')}
            </Empty>
          )}
        </div>
      </div>
    </>
  );
}
export function Team() {
  const { t, l, n, w, path, go } = usePlatform();
  const [term, setTerm] = useState('');
  const [active, setActive] = useState(path[1] === 'active' ? 1 : 0);
  const [dept, setDept] = useState(path[1] && departments[+path[1]] ? +path[1] + 1 : 0);
  const team = [...w.team].reverse().filter((s) => {
    const p = getPerson(s.person);
    return (
      (!active || (active === 1 && !s.paused) || (active === 2 && s.paused)) &&
      (!dept || dept - 1 === p.dept) &&
      match([nameOf(s), p.title, departments[p.dept].name], term)
    );
  });
  return (
    <>
      <Heading
        title={t('My AI employees', 'کارمندان هوشمند من')}
        sub={`${n(w.team.length)} ${t('team members', 'عضو تیم')} · ${n(w.team.filter((s) => !s.paused).length)} ${t('active', 'فعال')}`}
        action={
          <Button onClick={() => go('marketplace')}>
            <Plus size={18} />
            {t('Hire AI employee', 'استخدام کارمند هوشمند')}
          </Button>
        }
      />
      <div className="stack loose">
        <div className="spread wrap">
          <SearchField
            value={term}
            set={setTerm}
            placeholder={t('Search my employees', 'جست‌وجوی کارمندان من')}
          />
          <div className="row wrap">
            <select
              className="range"
              aria-label={t('Departments', 'دپارتمان‌ها')}
              value={dept}
              onChange={(e) => setDept(+e.target.value)}
            >
              {categories.map((d, i) => (
                <option key={i} value={i}>
                  {l(d)}
                </option>
              ))}
            </select>
            <Tabs
              items={[bi('All', 'همه'), bi('Active', 'فعال'), bi('Paused', 'متوقف')]}
              value={active}
              set={setActive}
              style="segment"
            />
          </div>
        </div>
        {team.length ? (
          <div className="team-grid">
            {team.map((s) => {
              const p = getPerson(s.person);
              const link = 'employee/' + s.uid;
              return (
                <article className="panel lift team-card stack" key={s.uid}>
                  <div className="spread">
                    <span className="muted">{l(departments[p.dept].name)}</span>
                    <Status staff={s} />
                  </div>
                  <button className="row" onClick={() => go(link)}>
                    <Avatar size={59} id={p.id} status={staffStatus(s, w)} />
                    <div className="grow">
                      <h3 className="truncate">{l(nameOf(s))}</h3>
                      <p>{l(p.title)}</p>
                    </div>
                  </button>
                  <div className="team-metrics">
                    <div>
                      <b>{n(doneCount(s, w))}</b>
                      <span>{t('Completed', 'تکمیل‌شده')}</span>
                    </div>
                    <div>
                      <b>
                        {n(w.tasks.filter((task) => task.uid === s.uid && task.status === 'todo').length)}
                      </b>
                      <span>{t('Pending', 'در انتظار')}</span>
                    </div>
                    <div>
                      <b>{n(s.tools.filter((key) => w.services[key].mode === 2).length)}</b>
                      <span>{t('Demo tools', 'ابزار آزمایشی')}</span>
                    </div>
                  </div>
                  <div className="row">
                    <Button className="grow" variant="outline" onClick={() => go(link)}>
                      {t('Workspace', 'فضای کار')}
                      <Arrow size={16} />
                    </Button>
                    <Button variant="danger" onClick={() => go(link + '/chat')}>
                      <MessageCircleMore size={16} />
                      {t('Chat', 'گفت‌وگو')}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            icon={UsersRound}
            action={
              <Button variant="text" onClick={() => go('marketplace')}>
                {t('Browse marketplace', 'مرور بازار کارمندان')}
                <Arrow />
              </Button>
            }
          >
            {t('No employees in this view.', 'کارمندی در این بخش پیدا نشد.')}
          </Empty>
        )}
      </div>
    </>
  );
}
export function Departments() {
  const { t, l, n, w, go, open } = usePlatform();
  return (
    <>
      <Heading
        title={t('Departments', 'دپارتمان‌ها')}
        sub={t(
          'Organize digital employees by business function.',
          'نیروی کار دیجیتال را به تفکیک واحد سازمانی مدیریت کنید.',
        )}
        action={<HireButton />}
      />
      <div className="team-grid">
        {departments.map((dept, i) => {
          const Icon = deptIcons[i];
          const team = w.team.filter((s) => getPerson(s.person).dept === i);
          const jobs = employees.filter((p) => p.dept === i);
          return (
            <section className="panel stack dept-panel" key={i}>
              <div className="row">
                <span className="tile-icon">
                  <Icon size={22} />
                </span>
                <div>
                  <h3>{l(dept.name)}</h3>
                  <small>
                    {n(jobs.length)} {t('available roles', 'نقش قابل استخدام')}
                  </small>
                </div>
              </div>
              <div className="spread">
                <div className="avatars">
                  {team.length ? (
                    team.slice(0, 4).map((s) => (
                      <button key={s.uid} aria-label={l(nameOf(s))} onClick={() => go('employee/' + s.uid)}>
                        <Avatar size={35} id={s.person} />
                      </button>
                    ))
                  ) : (
                    <small>{t('No team yet', 'هنوز کارمندی ندارد')}</small>
                  )}
                </div>
                {!!team.length && (
                  <Button variant="text" onClick={() => go('team/' + i)}>
                    {n(team.length)} {t('employees', 'کارمند')}
                    <Arrow chevron size={14} />
                  </Button>
                )}
              </div>
              <div className="row">
                <Button className="grow" variant="outline" onClick={() => go('marketplace/' + i)}>
                  {t('View roles', 'مشاهده نقش‌ها')}
                  <Arrow size={16} />
                </Button>
                <IconButton
                  icon={Plus}
                  className="btn danger"
                  label={t('Hire', 'استخدام')}
                  onClick={() => open({ kind: 'hire', dept: i })}
                />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
