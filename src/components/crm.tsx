'use client';
import { useState, type FormEvent } from 'react';
import {
  CircleDollarSign,
  ContactRound,
  History,
  ListTodo,
  Mail,
  MessageSquarePlus,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  Sparkles,
  Target,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { bi, same, segments, stages } from '@/lib/catalog';
import { nameOf, newId, type Contact } from '@/lib/workspace';
import { usePlatform } from './platform';
import {
  Arrow,
  Button,
  DemoNote,
  Empty,
  Field,
  Heading,
  Modal,
  PanelHead,
  Pill,
  SearchField,
  Tabs,
} from './ui';
import { Metric } from './charts';
import { TaskList, Timeline } from './tasks';

const stageColors = ['', 'info', 'attention', 'success'];
const tips = [
  bi(
    'This is a new lead. Ask about their timeline and decision process before proposing a product.',
    'این سرنخ تازه است. پیش از پیشنهاد محصول، درباره زمان‌بندی و فرایند تصمیم‌گیری مشتری پرس‌وجو کنید.',
  ),
  bi(
    'A qualified prospect is ready for a tailored demo. Confirm their top priority on the next call.',
    'مشتری واجد شرایط برای معرفی اختصاصی محصول آماده است. در تماس بعدی اولویت اصلی او را بپرسید.',
  ),
  bi(
    'The proposal is still open. Check whether budget or timing is blocking the decision.',
    'پیشنهاد هنوز باز است. بررسی کنید بودجه یا زمان‌بندی مانع تصمیم‌گیری نشده باشد.',
  ),
  bi(
    'The deal is won. Follow up on delivery and satisfaction before discussing a renewal.',
    'فروش موفق بوده است. پیش از صحبت درباره تمدید، وضعیت تحویل و رضایت مشتری را بررسی کنید.',
  ),
];
function Initials({ c }: { c: Contact }) {
  const { l } = usePlatform();
  return (
    <span className={'initials color-' + c.segment}>
      {l(c.name)
        .split(' ')
        .slice(0, 2)
        .map((x) => x.charAt(0))
        .join(' ')
        .toUpperCase()}
    </span>
  );
}
function useMoney() {
  const { n, t } = usePlatform();
  return (amount: number) => t('$' + n(amount), n(amount) + ' دلار');
}
export function ContactDialog() {
  const { modal, w, t, l, send, open } = usePlatform();
  const target = w.contacts.find((c) => c.id === modal?.id);
  const [c, setC] = useState<Contact>(
    () =>
      target ?? {
        id: newId(),
        name: same(''),
        company: same(''),
        email: '',
        phone: '',
        stage: 0,
        value: 0,
        segment: 1,
      },
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (send({ type: 'contact', contact: c }, bi('Customer saved', 'اطلاعات مشتری ذخیره شد'))) open(null);
  }
  return (
    <Modal
      title={target ? t('Edit customer', 'ویرایش مشتری') : t('New contact', 'مخاطب جدید')}
      footer={
        <>
          <Button variant="outline" onClick={() => open(null)}>
            {t('Cancel', 'انصراف')}
          </Button>
          <Button type="submit" form="contactForm">
            {t('Save contact', 'ذخیره مخاطب')}
          </Button>
        </>
      }
    >
      <form id="contactForm" onSubmit={submit} className="stack">
        <Field label={t('Full name', 'نام و نام خانوادگی')}>
          <input
            value={l(c.name)}
            maxLength={90}
            required
            onChange={(e) => setC({ ...c, name: same(e.target.value) })}
          />
        </Field>
        <Field label={t('Company', 'شرکت')}>
          <input
            value={l(c.company)}
            maxLength={90}
            required
            onChange={(e) => setC({ ...c, company: same(e.target.value) })}
          />
        </Field>
        <div className="grid-2">
          <Field label={t('Email', 'ایمیل')}>
            <input
              type="email"
              dir="ltr"
              value={c.email}
              maxLength={120}
              required
              onChange={(e) => setC({ ...c, email: e.target.value })}
            />
          </Field>
          <Field label={t('Phone number', 'شماره تماس')}>
            <input
              type="tel"
              dir="ltr"
              maxLength={36}
              value={c.phone}
              onChange={(e) => setC({ ...c, phone: e.target.value })}
            />
          </Field>
        </div>
        <div className="grid-2">
          <Field label={t('Segment', 'گروه مشتری')}>
            <select value={c.segment} onChange={(e) => setC({ ...c, segment: +e.target.value })}>
              {segments.map((v, i) => (
                <option value={i} key={i}>
                  {l(v)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('Pipeline stage', 'مرحله فروش')}>
            <select value={c.stage} onChange={(e) => setC({ ...c, stage: +e.target.value })}>
              {stages.map((v, i) => (
                <option value={i} key={i}>
                  {l(v)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={t('Opportunity value · USD', 'ارزش فرصت · دلار')}>
          <input
            type="number"
            min={0}
            max={1000000000}
            value={c.value || ''}
            onChange={(e) => setC({ ...c, value: Number(e.target.value) })}
          />
        </Field>
        <DemoNote small>
          {t('Use fictional contact information only.', 'فقط مشخصات ساختگی وارد کنید.')}
        </DemoNote>
      </form>
    </Modal>
  );
}
function ContactPage({ c }: { c: Contact }) {
  const { w, t, l, go, can, open, send } = usePlatform();
  const money = useMoney();
  const [note, setNote] = useState('');
  const logs = w.logs.filter((row) => row.contact === c.id);
  const tasks = w.tasks.filter((row) => row.contact === c.id);
  const related = ['c1', 'c2', 'c3'].indexOf(c.id);
  const [actor, setActor] = useState('');
  const [insight, setInsight] = useState('');
  const staff = w.team.filter((s) => s.permissions[2] && !s.paused);
  const assignee = staff.find((s) => s.uid === actor) ?? staff[0];
  const assign = () =>
    open({
      kind: 'assign',
      contact: c.id,
      uid: assignee?.uid,
      title: bi('Follow up with ' + c.name.en, 'پیگیری ' + c.name.fa),
    });
  const analyze = () => {
    if (!assignee) return;
    if (
      send(
        {
          type: 'chat',
          id: newId(),
          uid: assignee.uid,
          message: bi('Review CRM contact: ' + c.name.en, 'بررسی مخاطب CRM: ' + c.name.fa),
        },
        null,
      )
    )
      setInsight(assignee.uid);
  };
  return (
    <>
      <Button className="return-link" variant="text" onClick={() => go('crm')}>
        <Arrow back size={16} />
        {t('All customers', 'همه مشتریان')}
      </Button>
      <div className="employee-banner panel spread">
        <div className="row">
          <Initials c={c} />
          <div>
            <h1 className="break">{l(c.name)}</h1>
            <p>
              {l(c.company)} · {l(segments[c.segment])}
            </p>
          </div>
        </div>
        <div className="row">
          <Button
            variant="outline"
            disabled={!can('contact')}
            onClick={() => open({ kind: 'contact', id: c.id })}
          >
            <Pencil size={15} />
            {t('Edit', 'ویرایش')}
          </Button>
          <Button disabled={!can('assign')} onClick={assign}>
            <Plus size={16} />
            {t('Follow-up', 'پیگیری')}
          </Button>
        </div>
      </div>
      <div className="split-2">
        <div className="stack">
          <section className="panel">
            <PanelHead title={t('Interaction history', 'تاریخچه تعاملات')} icon={History} />
            <div className="stack">
              <Field label={t('Log a customer interaction', 'ثبت تعامل با مشتری')}>
                <textarea
                  value={note}
                  maxLength={1000}
                  disabled={!can('note')}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t(
                    'Meeting note, email summary or call outcome…',
                    'یادداشت جلسه، خلاصه ایمیل یا نتیجه تماس…',
                  )}
                />
              </Field>
              <div>
                <Button
                  disabled={!can('note') || !note.trim()}
                  onClick={() => {
                    if (send({ type: 'note', note, id: c.id })) setNote('');
                  }}
                  variant="outline"
                >
                  <MessageSquarePlus size={16} />
                  {t('Add note', 'ثبت یادداشت')}
                </Button>
              </div>
              {related >= 0 && (
                <button className="row related-call" onClick={() => go('voice/call/' + related)}>
                  <PhoneCall size={16} />
                  {t('View related call & transcript', 'مشاهده تماس مرتبط و متن مکالمه')}
                  <Arrow size={16} />
                </button>
              )}
              <Timeline items={logs} />
            </div>
          </section>
          <section className="panel">
            <PanelHead
              title={t('Follow-up tasks', 'کارهای پیگیری')}
              icon={ListTodo}
              action={
                <Button variant="text" onClick={assign} disabled={!can('assign')}>
                  <Plus size={14} />
                  {t('Add', 'افزودن')}
                </Button>
              }
            />
            <TaskList tasks={tasks} compact />
          </section>
        </div>
        <div className="stack">
          <section className="panel">
            <PanelHead title={t('Customer profile', 'پرونده مشتری')} icon={ContactRound} />
            <div className="stack profile-info">
              <span className="row">
                <Mail size={16} />
                <bdi>{c.email}</bdi>
              </span>
              <span className="row">
                <Phone size={16} />
                <bdi>{c.phone || '—'}</bdi>
              </span>
              <div className="spread">
                <span>{t('Opportunity', 'ارزش فرصت')}</span>
                <b>{money(c.value)}</b>
              </div>
              <Field label={t('Sales stage', 'مرحله فروش')}>
                <select
                  disabled={!can('contact')}
                  value={c.stage}
                  onChange={(e) => send({ type: 'contact', contact: { ...c, stage: +e.target.value } })}
                >
                  {stages.map((v, i) => (
                    <option key={i} value={i}>
                      {l(v)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </section>
          <section className="panel insight">
            <PanelHead
              title={t('AI insights', 'تحلیل هوشمند')}
              icon={Sparkles}
              action={<Pill tone="signature">{t('Demo', 'نمایشی')}</Pill>}
            />
            <div className="stack">
              <p>{l(tips[c.stage])}</p>
              {assignee ? (
                <>
                  <Field label={t('Authorized AI employee', 'کارمند هوشمند مجاز')}>
                    <select
                      value={assignee.uid}
                      onChange={(e) => {
                        setActor(e.target.value);
                        setInsight('');
                      }}
                    >
                      {staff.map((s) => (
                        <option key={s.uid} value={s.uid}>
                          {l(nameOf(s))}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {insight ? (
                    <>
                      <p className="break">
                        {l(w.chats.findLast((m) => m.uid === insight)?.reply ?? tips[c.stage])}
                      </p>
                      <Button variant="text" onClick={() => go('employee/' + insight + '/chat')}>
                        {t('View in chat', 'مشاهده در گفت‌وگو')}
                        <Arrow size={15} />
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" disabled={!can('chat')} onClick={analyze}>
                      {t('Ask for review', 'درخواست بررسی')}
                      <Arrow size={15} />
                    </Button>
                  )}
                </>
              ) : (
                <DemoNote>
                  {t('No active employees have CRM permission.', 'هیچ کارمند فعالی مجوز CRM ندارد.')}
                </DemoNote>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
export function CRM() {
  const { t, n, l, w, path, go, open, can, send } = usePlatform();
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState(-1);
  const money = useMoney();
  const customer = w.contacts.find((c) => c.id === path[1]);
  if (customer) return <ContactPage c={customer} key={customer.id} />;
  const tab = path[1] === 'pipeline' ? 1 : path[1] === 'followups' ? 2 : 0;
  const list = w.contacts.filter(
    (c) =>
      (segment === -1 || c.segment === segment) &&
      [c.name.fa, c.name.en, c.email, c.phone, c.company.fa, c.company.en]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const followups = w.tasks.filter((task) => list.some((c) => task.contact === c.id));
  const opportunities = list.filter((c) => c.stage !== 3);
  return (
    <>
      <Heading
        title={t('Customers & sales', 'مشتریان و فروش')}
        sub={t(
          'Manage relationships and give authorized employees context.',
          'روابط مشتریان را مدیریت و اطلاعات لازم را در اختیار کارمندان مجاز بگذارید.',
        )}
        action={
          <Button disabled={!can('contact')} onClick={() => open({ kind: 'contact' })}>
            <UserPlus size={17} />
            {t('New contact', 'مخاطب جدید')}
          </Button>
        }
      />
      <div className="grid-4 crm-metrics">
        <Metric title={t('Contacts', 'مخاطبان')} icon={UsersRound} value={n(list.length)} index={1} />
        <Metric
          title={t('Open opportunities', 'فرصت‌های باز')}
          icon={Target}
          value={n(opportunities.length)}
          index={2}
        />
        <Metric
          title={t('Open pipeline · USD', 'ارزش فرصت‌ها · دلار')}
          icon={CircleDollarSign}
          value={n(opportunities.reduce((sum, c) => sum + c.value, 0))}
          tone="var(--ice)"
          index={3}
        />
        <Metric
          title={t('Follow-up tasks', 'پیگیری‌ها')}
          icon={ListTodo}
          value={n(followups.length)}
          index={4}
        />
      </div>
      <Tabs
        items={[
          bi('Contacts', 'مخاطبان'),
          bi('Sales pipeline', 'مسیر فروش'),
          bi('Follow-ups', 'پیگیری‌ها'),
        ]}
        value={tab}
        set={(i) => go(['crm', 'crm/pipeline', 'crm/followups'][i])}
      />
      <div className="stack">
        <div className="spread wrap">
          <SearchField
            value={search}
            set={setSearch}
            placeholder={t('Contact, company, phone…', 'نام، شرکت، شماره تماس…')}
          />
          <select
            className="range"
            aria-label={t('Segment', 'گروه مشتری')}
            value={segment}
            onChange={(e) => setSegment(+e.target.value)}
          >
            <option value={-1}>{t('All segments', 'همه گروه‌ها')}</option>
            {segments.map((label, i) => (
              <option value={i} key={i}>
                {l(label)}
              </option>
            ))}
          </select>
        </div>
        {tab === 0 ? (
          <section className="panel table-panel">
            {list.length ? (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        t('Customer', 'مشتری'),
                        t('Company', 'شرکت'),
                        t('Segment', 'گروه مشتری'),
                        t('Stage', 'مرحله'),
                        t('Opportunity', 'ارزش فرصت'),
                        t('Profile', 'پرونده'),
                      ].map((label) => (
                        <th key={label}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <button className="row" onClick={() => go('crm/' + c.id)}>
                            <Initials c={c} />
                            <div>
                              <strong>{l(c.name)}</strong>
                              <small>{c.email}</small>
                            </div>
                          </button>
                        </td>
                        <td>{l(c.company)}</td>
                        <td>{l(segments[c.segment])}</td>
                        <td>
                          <Pill tone={stageColors[c.stage]}>{l(stages[c.stage])}</Pill>
                        </td>
                        <td>{money(c.value)}</td>
                        <td>
                          <Button variant="text" onClick={() => go('crm/' + c.id)}>
                            {t('View', 'مشاهده')}
                            <Arrow size={14} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty>{t('No matching contacts', 'مخاطبی پیدا نشد')}</Empty>
            )}
          </section>
        ) : tab === 1 ? (
          <div className="pipeline">
            {stages.map((stage, i) => {
              const group = list.filter((c) => c.stage === i);
              return (
                <section key={i} className="panel">
                  <div className="spread">
                    <Pill tone={stageColors[i]} dot>
                      {l(stage)}
                    </Pill>
                    <small>{n(group.length)}</small>
                  </div>
                  <h3>{money(group.reduce((sum, c) => sum + c.value, 0))}</h3>
                  {group.map((c) => (
                    <div className="deal-card stack tight" key={c.id}>
                      <button className="row" onClick={() => go('crm/' + c.id)}>
                        <Initials c={c} />
                        <div className="grow">
                          <strong className="break">{l(c.name)}</strong>
                          <small>{l(c.company)}</small>
                        </div>
                      </button>
                      <b>{money(c.value)}</b>
                      <select
                        className="range"
                        disabled={!can('contact')}
                        aria-label={l(c.name)}
                        value={c.stage}
                        onChange={(e) =>
                          send({ type: 'contact', contact: { ...c, stage: +e.target.value } })
                        }
                      >
                        {stages.map((s, j) => (
                          <option key={j} value={j}>
                            {l(s)}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        ) : (
          <section className="panel">
            <PanelHead
              title={t('Customer follow-ups', 'پیگیری مشتریان')}
              icon={ListTodo}
              action={
                <Button
                  variant="text"
                  disabled={!can('assign') || !list.length}
                  onClick={() => open({ kind: 'assign', contact: list[0].id })}
                >
                  <Plus size={15} />
                  {t('New follow-up', 'پیگیری جدید')}
                </Button>
              }
            />
            <TaskList tasks={followups} />
          </section>
        )}
      </div>
    </>
  );
}
