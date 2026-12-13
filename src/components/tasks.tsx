'use client';
import { useState } from 'react';
import {
  Check,
  ChevronDown,
  CircleCheckBig,
  ListChecks,
  Plus,
  ShieldCheck,
  UserRoundCheck,
  X,
} from 'lucide-react';
import { bi, getPerson, roles, same } from '@/lib/catalog';
import { isReview, nameOf, newId, restricted, taskLabels, type Audit, type Task } from '@/lib/workspace';
import { usePlatform } from './platform';
import {
  Arrow,
  Avatar,
  Button,
  Choice,
  DemoNote,
  Empty,
  Field,
  Guard,
  Heading,
  Modal,
  PanelHead,
  Pill,
  SearchField,
  Tabs,
} from './ui';

export function Timeline({ items, verbose = false }: { items: Audit[]; verbose?: boolean }) {
  const { t, l, w, date } = usePlatform();
  const [limit, setLimit] = useState(10);
  if (!items.length) return <Empty>{t('No activity yet.', 'هنوز فعالیتی ثبت نشده است.')}</Empty>;
  return (
    <div className="timeline">
      {items.slice(0, limit).map((item, i) => {
        const person = w.team.find((x) => x.uid === item.uid);
        return (
          <div className="event" key={item.at + '-' + i}>
            <i />
            <div className="grow">
              <div className="spread">
                <strong>{l(item.label)}</strong>
                <small>
                  {date(item.at, 'short')} · {date(item.at, 'time')}
                </small>
              </div>
              <p className="break">
                {person && <span>{l(nameOf(person))} · </span>}
                {l(item.detail)}
              </p>
              {verbose && (
                <small>
                  {t('Actor role: ', 'نقش کاربر: ')}
                  {l(roles[item.role])}
                  {item.actor && ' · ' + item.actor}
                </small>
              )}
            </div>
          </div>
        );
      })}
      {items.length > limit && (
        <Button variant="text" onClick={() => setLimit(limit + 10)}>
          {t('Show more', 'نمایش بیشتر')}
          <ChevronDown size={16} />
        </Button>
      )}
    </div>
  );
}
export function TaskList({
  tasks,
  compact = false,
  approval = false,
}: {
  tasks: Task[];
  compact?: boolean;
  approval?: boolean;
}) {
  const { t, l, w, open, date, can } = usePlatform();
  const [limit, more] = useState(12);
  if (!tasks.length)
    return (
      <Empty icon={CircleCheckBig}>
        {approval
          ? t('No requests awaiting approval.', 'درخواستی برای تأیید وجود ندارد.')
          : t('No tasks in this view.', 'کاری در این بخش وجود ندارد.')}
      </Empty>
    );
  return (
    <div className={'task-list ' + (compact ? 'compact' : '')}>
      {tasks.slice(0, limit).map((task) => {
        const s = w.team.find((s) => s.uid === task.uid)!;
        const person = nameOf(s);
        const review = isReview(task.status);
        const canAct = can('review') && (w.role === 0 || task.status !== 'human');
        const view = () => open({ kind: 'result', id: task.id });
        return (
          <div className="task-row" key={task.id}>
            <button className="row grow" onClick={view}>
              <Avatar id={s.person} size={36} />
              <div className="grow">
                <strong className="break">{l(task.title)}</strong>
                <small>
                  {l(person)} · {task.due ? date(+task.due, 'short') : date(task.at, 'time')}
                </small>
              </div>
            </button>
            {(!compact || !approval) && (
              <Pill tone={task.status} dot>
                {l(taskLabels[task.status])}
              </Pill>
            )}
            {!compact || approval ? (
              <div className="row task-controls">
                {canAct && review && !compact && (
                  <Button
                    className="sm"
                    variant="subtle"
                    onClick={() => open({ kind: 'decision', id: task.id, choice: 'reject' })}
                  >
                    {t('Reject', 'رد')}
                  </Button>
                )}
                <Button className="sm" variant={review && canAct ? 'danger' : 'outline'} onClick={view}>
                  {review && canAct
                    ? t('Review', 'بررسی')
                    : task.status === 'todo' && canAct
                      ? t('Manage', 'مدیریت')
                      : t('Details', 'جزئیات')}
                  <Arrow size={14} chevron />
                </Button>
              </div>
            ) : null}
          </div>
        );
      })}
      {tasks.length > limit && (
        <Button variant="text" onClick={() => more(limit + 12)}>
          {t('More tasks', 'کارهای بیشتر')}
          <ChevronDown size={16} />
        </Button>
      )}
    </div>
  );
}
export function AssignTask() {
  const { w, modal, t, l, send, open } = usePlatform();
  const [contact, setContact] = useState(modal?.contact ?? '');
  const [uid, setUid] = useState(modal?.uid ?? '');
  const [title, setTitle] = useState(modal?.title ?? same(''));
  const [approval, setApproval] = useState(false);
  const [due, setDue] = useState(0);
  const [openedAt] = useState(() => Date.now());
  const available = w.team.filter((s) => !s.paused && (!contact || s.permissions[2]));
  const selected = available.find((s) => s.uid === uid) ?? available[0];
  const review = selected?.strict || restricted(title.en + ' ' + title.fa);
  const dueOptions = [
    bi('Today', 'امروز'),
    bi('Tomorrow', 'فردا'),
    bi('In 3 days', 'سه روز دیگر'),
    bi('In a week', 'یک هفته دیگر'),
  ];
  const save = () => {
    if (
      selected &&
      send(
        {
          type: 'assign',
          task: {
            id: newId(),
            title,
            review: approval || review,
            contact: contact || undefined,
            uid: selected.uid,
            due: String(openedAt + [0, 1, 3, 7][due] * 86400000),
          },
        },
        bi('Task assigned', 'کار واگذار شد'),
      )
    )
      open(null);
  };
  return (
    <Modal
      title={modal?.contact ? t('Create follow-up', 'ثبت پیگیری') : t('Assign a task', 'واگذاری کار')}
      footer={
        <>
          <Button variant="outline" onClick={() => open(null)}>
            {t('Cancel', 'انصراف')}
          </Button>
          <Button onClick={save} disabled={!selected || !title.en.trim()}>
            {t('Assign task', 'واگذاری کار')}
            <Arrow size={17} />
          </Button>
        </>
      }
    >
      <div className="stack">
        <Field label={t('Task or instruction', 'عنوان یا دستور کار')}>
          <textarea
            maxLength={500}
            value={l(title)}
            onChange={(e) => setTitle(same(e.target.value))}
            placeholder={t('What should your employee do?', 'کارمند چه کاری باید انجام دهد؟')}
          />
        </Field>
        <Field label={t('Related customer', 'مشتری مرتبط')}>
          <select value={contact} onChange={(e) => setContact(e.target.value)}>
            <option value="">{t('None', 'بدون مشتری')}</option>
            {w.contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {l(c.name)} · {l(c.company)}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t('Assign to', 'واگذاری به')}
          hint={
            contact
              ? t(
                  'Only active employees with CRM access are listed.',
                  'فقط کارمندان فعال دارای مجوز CRM نمایش داده می‌شوند.',
                )
              : undefined
          }
        >
          <select disabled={!selected} value={selected?.uid ?? ''} onChange={(e) => setUid(e.target.value)}>
            {available.map((s) => (
              <option key={s.uid} value={s.uid}>
                {l(nameOf(s))} · {l(getPerson(s.person).title)}
              </option>
            ))}
            {!available.length && (
              <option value="">{t('No employees with access', 'کارمند مجاز وجود ندارد')}</option>
            )}
          </select>
        </Field>
        <Field label={t('Due date', 'موعد انجام')}>
          <select value={due} onChange={(e) => setDue(+e.target.value)}>
            {dueOptions.map((item, i) => (
              <option key={i} value={i}>
                {l(item)}
              </option>
            ))}
          </select>
        </Field>
        <Choice on={approval || !!review} change={() => setApproval(!approval)} disabled={!!review}>
          {t('Require human approval', 'الزام تأیید انسانی')}
        </Choice>
        <Guard />
      </div>
    </Modal>
  );
}
export function Decision() {
  const { t, modal, w, l, send, open, go, date, can } = usePlatform();
  const [choice, decide] = useState(modal?.choice);
  const task = w.tasks.find((t) => t.id === modal?.id);
  if (!task) return null;
  const staff = w.team.find((s) => s.uid === task.uid)!;
  const c = w.contacts.find((c) => c.id === task.contact);
  const review = isReview(task.status);
  const actions = {
    approve: t('Approve in demo', 'تأیید در دمو'),
    reject: t('Reject request', 'رد درخواست'),
    complete: t('Simulate task completion', 'شبیه‌سازی انجام کار'),
    escalate: t('Escalate to owner', 'ارجاع به مالک'),
  };
  const canAct = can('review') && (task.status !== 'human' || !w.role);
  const submit = () => {
    if (
      choice &&
      send({ type: 'review', id: task.id, choice }, bi('Task status updated', 'وضعیت کار به‌روز شد'))
    )
      open(null);
  };
  return (
    <Modal
      title={choice ? actions[choice] : t('Task details', 'جزئیات کار')}
      footer={
        choice ? (
          <>
            <Button variant="outline" onClick={() => decide(undefined)}>
              {t('Back', 'بازگشت')}
            </Button>
            <Button onClick={submit}>
              <Check size={16} />
              {t('Confirm', 'تأیید نهایی')}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={() => open(null)}>
              {t('Close', 'بستن')}
            </Button>
            {canAct && (review || task.status === 'todo') && (
              <div className="row">
                {review && (
                  <Button variant="danger" onClick={() => decide('reject')}>
                    <X size={16} />
                    {t('Reject', 'رد')}
                  </Button>
                )}
                <Button
                  disabled={!review && staff.paused}
                  onClick={() => decide(review ? 'approve' : 'complete')}
                >
                  <Check size={16} />
                  {review ? t('Approve', 'تأیید') : t('Complete', 'تکمیل')}
                </Button>
              </div>
            )}
          </>
        )
      }
    >
      <div className="stack">
        <div className="spread">
          <button className="row" onClick={() => go('employee/' + task.uid)}>
            <Avatar id={staff.person} size={40} />
            <div>
              <strong>{l(nameOf(staff))}</strong>
              <div>
                <small>{l(getPerson(staff.person).title)}</small>
              </div>
            </div>
          </button>
          <Pill dot tone={task.status}>
            {l(taskLabels[task.status])}
          </Pill>
        </div>
        <h3 className="break">{l(task.title)}</h3>
        <div className="row-options">
          <div className="spread">
            <span>{t('Last updated', 'آخرین تغییر')}</span>
            <small>
              {date(task.at)} · {date(task.at, 'time')}
            </small>
          </div>
          {task.due && (
            <div className="spread">
              <span>{t('Due', 'موعد')}</span>
              <small>{date(+task.due)}</small>
            </div>
          )}
          {c && (
            <div className="spread">
              <span>{t('Customer', 'مشتری')}</span>
              <Button variant="text" onClick={() => go('crm/' + c.id)}>
                {l(c.name)}
                <Arrow size={14} />
              </Button>
            </div>
          )}
        </div>
        {task.result && !task.review && <p className="break">{l(task.result)}</p>}
        {choice ? (
          <DemoNote>
            {t(
              'Confirm this simulated decision? It will be recorded in the audit log. No external action will take place.',
              'این تصمیم نمایشی ثبت شود؟ نتیجه در تاریخچه رویدادها ذخیره می‌شود. هیچ عملیات خارجی انجام نخواهد شد.',
            )}
          </DemoNote>
        ) : (
          <>
            {task.review && <Guard />}
            {!review && staff.paused && task.status === 'todo' && (
              <DemoNote>
                {t(
                  'Resume this employee to complete the task.',
                  'برای تکمیل کار، فعالیت کارمند را از سر بگیرید.',
                )}
              </DemoNote>
            )}
            {canAct && (task.status === 'todo' || task.status === 'approval') && (
              <Button variant="outline" onClick={() => decide('escalate')}>
                <UserRoundCheck size={18} />
                {actions.escalate}
              </Button>
            )}
            {task.status === 'human' && w.role !== 0 && (
              <DemoNote>
                {t('Only the owner may resolve escalations.', 'فقط مالک می‌تواند به ارجاع‌ها رسیدگی کند.')}
              </DemoNote>
            )}
            {task.status === 'done' && task.review && (
              <DemoNote>
                {t(
                  'Only the review was completed. This demo does not execute any transactions.',
                  'فقط بررسی تکمیل شد. این دمو هیچ تراکنشی انجام نمی‌دهد.',
                )}
              </DemoNote>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
export function Tasks() {
  const { t, l, n, w, open, path, go, can } = usePlatform();
  const [term, setTerm] = useState('');
  const [uid, setUid] = useState('');
  const indices = ['all', 'pending', 'approvals', 'completed', 'rejected', 'activity'];
  const tab = Math.max(0, indices.indexOf(path[1]));
  const approvals = w.tasks.filter((task) => isReview(task.status)).length;
  const tabs = [
    bi('All tasks', 'همه کارها'),
    bi('Pending', 'در انتظار'),
    bi(`Approvals (${n(approvals)})`, `صف تأیید (${n(approvals)})`),
    bi('Completed', 'تکمیل‌شده'),
    bi('Rejected', 'رد شده'),
    bi('Activity', 'فعالیت‌ها'),
  ];
  const filtered = w.tasks
    .filter(
      (task) =>
        (!uid || uid === task.uid) &&
        (!term ||
          (task.title.fa + ' ' + task.title.en).toLowerCase().includes(term.trim().toLowerCase())) &&
        [
          true,
          task.status === 'todo',
          isReview(task.status),
          task.status === 'done',
          task.status === 'rejected',
        ][tab],
    )
    .sort((a, b) => b.at - a.at);
  return (
    <>
      <Heading
        title={t('Tasks & workflows', 'کارها و گردش کار')}
        sub={t(
          'Assign work, supervise sensitive decisions and escalate to an owner.',
          'کارها را واگذار کنید، تصمیم‌های حساس را بررسی و به مالک ارجاع دهید.',
        )}
        action={
          <Button disabled={!can('assign')} onClick={() => open({ kind: 'assign' })}>
            <Plus size={17} />
            {t('New task', 'کار جدید')}
          </Button>
        }
      />
      <Tabs value={tab} set={(i) => go('tasks/' + indices[i])} items={tabs} />
      {tab === 5 ? (
        <section className="panel">
          <Timeline items={w.logs} />
        </section>
      ) : (
        <div className="stack">
          {tab === 2 && <Guard />}
          <div className="spread wrap">
            <SearchField value={term} set={setTerm} placeholder={t('Search tasks', 'جست‌وجوی کارها')} />
            <select
              className="range"
              aria-label={t('Employee', 'کارمند')}
              value={uid}
              onChange={(e) => setUid(e.target.value)}
            >
              <option value="">{t('All employees', 'همه کارمندان')}</option>
              {w.team.map((s) => (
                <option key={s.uid} value={s.uid}>
                  {l(nameOf(s))}
                </option>
              ))}
            </select>
          </div>
          <div className="panel">
            <PanelHead
              title={l(tabs[tab])}
              icon={tab === 2 ? ShieldCheck : ListChecks}
              action={
                <Pill>
                  {n(filtered.length)} {t('items', 'مورد')}
                </Pill>
              }
            />
            <TaskList tasks={filtered} approval={tab === 2} />
          </div>
        </div>
      )}
    </>
  );
}
