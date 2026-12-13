'use client';
import { useState } from 'react';
import {
  BookOpenText,
  CheckCheck,
  ClipboardList,
  Clock3,
  FileText,
  Fingerprint,
  History,
  MessageCircleMore,
  Pause,
  Play,
  Plug,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
} from 'lucide-react';
import { bi, departments, getPerson, schedules } from '@/lib/catalog';
import { connectionNames, integrations } from '@/lib/services';
import { doneCount, isReview, nameOf, staffStatus, type Staff } from '@/lib/workspace';
import { usePlatform } from './platform';
import { Arrow, Avatar, Button, Choice, DemoNote, Empty, Field, PanelHead, Status, Tabs } from './ui';
import { ServiceLogo } from './logos';
import { Permissions, Rules } from './hiring';
import { ChatBox } from './chat';
import { TaskList, Timeline } from './tasks';
import { Metric } from './charts';
import { PersonalReport } from './analytics';

function EmployeeSummary({ s }: { s: Staff }) {
  const { t, l, w, n, go, open, can } = usePlatform();
  const [tab, setTab] = useState(0);
  const tasks = w.tasks.filter((task) => s.uid === task.uid);
  const p = getPerson(s.person);
  const filtered = tasks.filter(
    (task) => [true, task.status === 'todo', isReview(task.status), task.status === 'done'][tab],
  );
  return (
    <div className="stack">
      <div className="grid-4">
        <Metric
          title={t('Tasks completed', 'کارهای انجام‌شده')}
          value={n(doneCount(s, w))}
          icon={CheckCheck}
          action={() => setTab(3)}
        />
        <Metric
          title={t('Pending', 'در انتظار انجام')}
          value={n(tasks.filter((task) => task.status === 'todo').length)}
          icon={Clock3}
          index={1}
          tone="var(--violet-soft)"
          action={() => setTab(1)}
        />
        <Metric
          title={t('Approvals', 'صف تأیید')}
          value={n(tasks.filter((task) => isReview(task.status)).length)}
          icon={ShieldCheck}
          index={2}
          action={() => setTab(2)}
        />
        <Metric
          title={t('Tools · demo', 'ابزارها · نمایشی')}
          value={n(s.tools.filter((k) => w.services[k].mode === 2).length)}
          icon={Plug}
          index={3}
          tone="var(--ice)"
          action={() => go('employee/' + s.uid + '/access')}
        />
      </div>
      <div className="split-2">
        <section className="panel">
          <PanelHead
            title={t('Daily tasks', 'کارهای روزانه')}
            icon={ClipboardList}
            action={
              <Button
                variant="text"
                disabled={s.paused || !can('assign')}
                onClick={() => open({ kind: 'assign', uid: s.uid })}
              >
                <Plus size={16} />
                {t('New task', 'کار جدید')}
              </Button>
            }
          />
          <Tabs
            style="segment"
            items={[
              bi('All', 'همه'),
              bi('Pending', 'در انتظار'),
              bi('Approval', 'تأیید'),
              bi('Completed', 'انجام‌شده'),
            ]}
            value={tab}
            set={setTab}
          />
          <TaskList tasks={filtered} compact />
        </section>
        <div className="stack">
          <section className="panel">
            <PanelHead title={t('Job description', 'شرح شغل')} icon={FileText} />
            <p>{l(p.about)}</p>
            <div className="emp-details">
              {s.duties.map((i) => (
                <div key={i} className="row">
                  <CheckCheck size={15} />
                  {l(p.duties[i])}
                </div>
              ))}
              {s.extra && (
                <div className="row break">
                  <CheckCheck size={15} />
                  {s.extra}
                </div>
              )}
              <div className="row muted">
                <Clock3 size={15} />
                {l(schedules[s.schedule])}
              </div>
            </div>
          </section>
          <section className="panel">
            <PanelHead title={t('Activity timeline', 'تاریخچه فعالیت‌ها')} icon={History} />
            <Timeline items={w.logs.filter((item) => item.uid === s.uid).slice(0, 7)} />
          </section>
        </div>
      </div>
    </div>
  );
}
function Controls({ s, access }: { s: Staff; access: boolean }) {
  const { w, open, send, t, l, can } = usePlatform();
  const [draft, setDraft] = useState(s);
  const disabled = !can('adjust');
  const toggle = (key: string) =>
    setDraft({
      ...draft,
      tools: draft.tools.includes(key) ? draft.tools.filter((k) => k !== key) : [...draft.tools, key],
    });
  const [all, setAll] = useState(false);
  return (
    <div className="stack">
      {access ? (
        <div className="grid-2 employee-forms">
          <section className="panel">
            <PanelHead title={t('Employee permissions', 'دسترسی‌های کارمند')} icon={Fingerprint} />
            <Permissions staff={draft} disabled={disabled} onChange={setDraft} />
          </section>
          <section className="panel">
            <PanelHead
              title={t('Connected tools', 'ابزارهای متصل')}
              icon={Plug}
              action={
                <Button variant="text" onClick={() => setAll(!all)}>
                  {all ? t('Assigned only', 'فقط موارد انتخابی') : t('All tools', 'همه ابزارها')}
                </Button>
              }
            />
            <div className="stack tight">
              {integrations
                .filter((i) => all || draft.tools.includes(i.key) || s.tools.includes(i.key))
                .map((tool) => (
                  <div className="row" key={tool.key}>
                    <Choice
                      disabled={disabled}
                      on={draft.tools.includes(tool.key)}
                      change={() => toggle(tool.key)}
                    >
                      <ServiceLogo id={tool.key} />
                      {l(tool.name)}
                    </Choice>
                    <Button
                      variant="outline"
                      className="sm"
                      onClick={() => open({ kind: 'connect', id: tool.key })}
                    >
                      {l(connectionNames[w.services[tool.key].mode])}
                    </Button>
                  </div>
                ))}
              <DemoNote small>
                {t(
                  'Selecting a tool only grants access. Configure a simulated connection separately.',
                  'انتخاب ابزار فقط مجوز استفاده می‌دهد. اتصال نمایشی را جداگانه تنظیم کنید.',
                )}
              </DemoNote>
            </div>
          </section>
        </div>
      ) : (
        <div className="grid-2 employee-forms">
          <section className="panel">
            <PanelHead title={t('Knowledge base', 'پایگاه دانش')} icon={BookOpenText} />
            <Field
              label={t('Company notes, FAQs & procedures', 'یادداشت‌ها، سوالات رایج و فرایندهای شرکت')}
              hint={t(
                'Use fictional data. Ask about “policy” in chat to review saved notes.',
                'از داده ساختگی استفاده کنید. در گفت‌وگو «دستورالعمل» را بپرسید تا یادداشت‌ها را ببینید.',
              )}
            >
              <textarea
                disabled={disabled}
                className="knowledge"
                placeholder={t('Add a reference for this employee…', 'محتوای مرجع برای کارمند وارد کنید…')}
                value={draft.knowledge}
                maxLength={2000}
                onChange={(e) => setDraft({ ...draft, knowledge: e.target.value })}
              />
            </Field>
          </section>
          <section className="panel">
            <PanelHead title={t('Instructions & rules', 'دستورالعمل و قوانین')} icon={Settings2} />
            <Rules disabled={disabled} staff={draft} onChange={setDraft} />
          </section>
        </div>
      )}
      <div className="row">
        <Button
          disabled={disabled}
          onClick={() => send({ type: 'adjust', staff: { ...draft, paused: s.paused } })}
        >
          <Save size={16} />
          {t('Save changes', 'ذخیره تغییرات')}
        </Button>
      </div>
    </div>
  );
}
export function EmployeePage() {
  const { w, path, t, l, go, send, can } = usePlatform();
  const s = w.team.find((item) => item.uid === path[1]);
  if (!s)
    return (
      <Empty action={<Button onClick={() => go('team')}>{t('My employees', 'کارمندان من')}</Button>}>
        {t('This employee is not in this workspace.', 'این کارمند در فضای کاری شما نیست.')}
      </Empty>
    );
  const p = getPerson(s.person);
  const tabs = ['overview', 'chat', 'knowledge', 'access', 'reports'];
  const tab = Math.max(0, tabs.indexOf(path[2]));
  const switchTo = (i: number) => go(`employee/${s.uid}/${tabs[i]}`);
  return (
    <>
      <Button className="return-link" variant="text" onClick={() => go('team')}>
        <Arrow back size={17} />
        {t('My AI employees', 'کارمندان هوشمند من')}
      </Button>
      <div className="panel employee-banner spread">
        <div className="row">
          <Avatar id={p.id} size={78} status={staffStatus(s, w)} />
          <div className="grow">
            <div className="row wrap">
              <h1 className="break">{l(nameOf(s))}</h1>
              <Status staff={s} />
            </div>
            <p>
              {l(p.title)} · {l(departments[p.dept].name)}
            </p>
          </div>
        </div>
        <div className="row wrap">
          <Button
            disabled={!can('adjust')}
            variant="outline"
            onClick={() => send({ type: 'adjust', staff: { ...s, paused: !s.paused } })}
          >
            {s.paused ? <Play size={15} /> : <Pause size={15} />}
            {s.paused ? t('Resume', 'ادامه فعالیت') : t('Pause', 'توقف فعالیت')}
          </Button>
          <Button disabled={s.paused || !can('chat')} onClick={() => switchTo(1)}>
            <MessageCircleMore size={17} />
            {t('Chat', 'گفت‌وگو')}
          </Button>
        </div>
      </div>
      <Tabs
        items={[
          bi('Overview', 'نمای کلی'),
          bi('Conversation history', 'گفت‌وگوها'),
          bi('Knowledge & rules', 'دانش و دستورالعمل‌ها'),
          bi('Permissions & tools', 'دسترسی و ابزارها'),
          bi('Reports & performance', 'گزارش و عملکرد'),
        ]}
        value={tab}
        set={switchTo}
      />
      {tab === 0 ? (
        <EmployeeSummary s={s} />
      ) : tab === 1 ? (
        <div className="panel employee-chat">
          <ChatBox staff={s} />
        </div>
      ) : tab === 4 ? (
        <PersonalReport staff={s} />
      ) : (
        <Controls key={tab} s={s} access={tab === 3} />
      )}
    </>
  );
}
