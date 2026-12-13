'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  ChevronDown,
  Fingerprint,
  KeyRound,
  MessageCircleMore,
  Pencil,
  Sparkles,
  UserRoundPlus,
} from 'lucide-react';
import { bi, departments, employees, getPerson, grants, schedules } from '@/lib/catalog';
import { nameOf, newId, staffDefaults, type Staff } from '@/lib/workspace';
import { getService, integrations } from '@/lib/services';
import { usePlatform } from './platform';
import {
  Arrow,
  Avatar,
  BothLanguages,
  Button,
  Choice,
  DemoNote,
  deptIcons,
  Field,
  Guard,
  Modal,
  Pill,
  Toggle,
} from './ui';
import { ServiceLogo } from './logos';
import { ChatBox } from './chat';

export function Profile({ person }: { person: number }) {
  const { t, l, open, can } = usePlatform();
  const p = getPerson(person);
  const d = departments[p.dept];
  const access = staffDefaults(p.id, 'profile').permissions;
  return (
    <Modal
      wide
      className="employee-profile"
      title={t('Employee profile', 'پروفایل کارمند')}
      footer={
        <>
          <Button variant="outline" onClick={() => open({ kind: 'preview', person, back: true })}>
            <MessageCircleMore size={17} />
            {t('Preview conversation', 'پیش‌نمایش گفت‌وگو')}
          </Button>
          <Button disabled={!can('hire')} onClick={() => open({ kind: 'hire', person })}>
            <UserRoundPlus size={17} />
            {t('Hire', 'استخدام')} {l(p.name)}
          </Button>
        </>
      }
    >
      <div className="stack loose">
        <div className="row profile-header">
          <Avatar id={p.id} size={82} />
          <div>
            <h2>{l(p.name)}</h2>
            <p>
              {l(p.title)} · {l(d.name)}
            </p>
            <BothLanguages />
          </div>
        </div>
        <div className="stack tight">
          <p>{l(p.about)}</p>
          <div className="row wrap">
            {p.skills.map((skill) => (
              <Pill key={skill.en}>{l(skill)}</Pill>
            ))}
          </div>
        </div>
        <div className="grid-2">
          <div className="stack tight profile-box">
            <h4>
              <Briefcase size={17} />
              {t('Responsibilities', 'مسئولیت‌ها')}
            </h4>
            {p.duties.map((duty) => (
              <span key={duty.en}>
                <Check size={15} />
                {l(duty)}
              </span>
            ))}
          </div>
          <div className="stack tight profile-box">
            <h4>
              <Sparkles size={17} />
              {t('Capabilities & KPIs', 'توانایی‌ها و شاخص‌ها')}
            </h4>
            <span>
              {t(
                'Analyze assigned data, draft reports and escalate exceptions.',
                'تحلیل داده‌های مجاز، تهیه پیش‌نویس گزارش و ارجاع موارد خاص.',
              )}
            </span>
            {d.kpi.map((k) => (
              <span key={k.en}>
                <Check size={15} />
                {l(k)}
              </span>
            ))}
          </div>
          <div className="stack tight profile-box">
            <h4>
              <Fingerprint size={17} />
              {t('Suggested access', 'دسترسی پیشنهادی')}
            </h4>
            <span>{l(d.scope)}</span>
            {grants
              .filter((_, i) => access[i])
              .map((g) => (
                <span key={g.en}>
                  <Check size={15} />
                  {l(g)}
                </span>
              ))}
          </div>
          <div className="stack tight profile-box">
            <h4>
              <KeyRound size={17} />
              {t('Required integrations', 'اتصال‌های مورد نیاز')}
            </h4>
            {d.tools.map((tool) => (
              <span key={tool}>
                <ServiceLogo id={tool} />
                {l(getService(tool).name)}
              </span>
            ))}
          </div>
        </div>
        <Guard />
      </div>
    </Modal>
  );
}
export function PreviewChat({ person, back }: { person: number; back?: boolean }) {
  const { t, l, open, can } = usePlatform();
  const p = getPerson(person);
  return (
    <Modal
      title={t('Conversation preview', 'پیش‌نمایش گفت‌وگو')}
      className="chat-modal"
      footer={
        <>
          <Button variant="outline" onClick={() => open({ kind: 'profile', person })}>
            <Arrow size={15} back />
            {t('Profile', 'پروفایل')}
          </Button>
          <Button disabled={!can('hire')} onClick={() => open({ kind: 'hire', person })}>
            {t('Hire', 'استخدام')} {l(p.name)}
            <Arrow size={15} />
          </Button>
        </>
      }
      onClose={() => open(back ? { kind: 'profile', person } : null)}
    >
      <ChatBox preview staff={staffDefaults(person, 'preview')} />
    </Modal>
  );
}
const steps = [
  bi('Department', 'دپارتمان'),
  bi('Employee', 'کارمند'),
  bi('Responsibilities', 'مسئولیت‌ها'),
  bi('Systems', 'سیستم‌ها'),
  bi('Permissions', 'دسترسی‌ها'),
  bi('Rules', 'قوانین'),
  bi('Review', 'بازبینی'),
];
const prompts = [
  bi('Choose a department', 'دپارتمان را انتخاب کنید'),
  bi('Select an AI employee', 'کارمند هوشمند را انتخاب کنید'),
  bi('Define job responsibilities', 'مسئولیت‌های شغلی را تعیین کنید'),
  bi('Connect company systems', 'سیستم‌های شرکت را انتخاب کنید'),
  bi('Set access permissions', 'مجوزهای دسترسی را تعیین کنید'),
  bi('Configure working rules', 'قوانین کاری را تنظیم کنید'),
  bi('Review and hire', 'بازبینی و استخدام'),
];
export function Permissions({
  staff,
  onChange,
  disabled = false,
}: {
  staff: Staff;
  onChange: (next: Staff) => void;
  disabled?: boolean;
}) {
  const { l } = usePlatform();
  return (
    <div className="stack">
      <div className="row-options">
        {grants.map((label, i) => (
          <div className="spread" key={i}>
            <div>
              {l(label)}
              {i === 0 && <small>{l(departments[getPerson(staff.person).dept].scope)}</small>}
            </div>
            <Toggle
              disabled={disabled}
              on={staff.permissions[i]}
              label={l(label)}
              change={() =>
                onChange({
                  ...staff,
                  permissions: staff.permissions.map((item, j) => (i === j ? !item : item)),
                })
              }
            />
          </div>
        ))}
      </div>
      <Guard />
    </div>
  );
}
export function Rules({
  staff,
  onChange,
  disabled = false,
}: {
  staff: Staff;
  onChange: (next: Staff) => void;
  disabled?: boolean;
}) {
  const { t, l } = usePlatform();
  const label = t('Require approval for every task', 'تأیید انسانی برای تمام کارها');
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label={t('Employee display name', 'نام نمایشی کارمند')}>
          <input
            type="text"
            disabled={disabled}
            placeholder={l(nameOf({ ...staff, alias: '' }))}
            value={staff.alias}
            maxLength={42}
            onChange={(e) => onChange({ ...staff, alias: e.target.value })}
          />
        </Field>
        <Field label={t('Working hours', 'ساعات کاری')}>
          <select
            disabled={disabled}
            value={staff.schedule}
            onChange={(e) => onChange({ ...staff, schedule: +e.target.value })}
          >
            {schedules.map((item, i) => (
              <option key={i} value={i}>
                {l(item)}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label={t('Standing instructions', 'دستورالعمل‌های کاری')}>
        <textarea
          disabled={disabled}
          value={staff.instructions}
          maxLength={2000}
          placeholder={t(
            'Example: Prepare a summary before each weekly review.',
            'نمونه: پیش از جلسه هفتگی، خلاصه عملکرد را آماده کن.',
          )}
          onChange={(e) => onChange({ ...staff, instructions: e.target.value })}
        />
      </Field>
      <div className="row-options">
        <div className="spread">
          <span>{label}</span>
          <Toggle
            label={label}
            disabled={disabled}
            on={staff.strict}
            change={() => onChange({ ...staff, strict: !staff.strict })}
          />
        </div>
      </div>
    </div>
  );
}
export function Hiring() {
  const { modal, t, w, l, n, open, send, go, can } = usePlatform();
  const [step, setStep] = useState(0);
  const [dept, setDept] = useState<number | undefined>(
    modal?.person !== undefined ? getPerson(modal.person).dept : modal?.dept,
  );
  const makeStaff = (person: number) => {
    const copy = w.team.filter((s) => s.person === person).length + 1;
    return { ...staffDefaults(person, newId()), copy };
  };
  const [draft, setDraft] = useState<Staff | undefined>(() =>
    modal?.person !== undefined ? makeStaff(modal.person) : undefined,
  );
  const [showAll, setShowAll] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const p = draft ? getPerson(draft.person) : undefined;
  const d = dept !== undefined ? departments[dept] : undefined;
  useEffect(() => {
    const el = anchor.current?.closest('.modal-body');
    if (el) el.scrollTop = 0;
  }, [step]);
  const valid =
    step === 0
      ? !!d
      : step === 1
        ? !!p
        : step === 2
          ? !!(draft?.duties.length || draft?.extra.trim())
          : true;
  const finish = () => {
    if (!draft || !p) return;
    const staff = draft;
    if (
      send(
        { type: 'hire', staff },
        bi(`${p.name.en} joined your workforce.`, `${p.name.fa} به تیم شما اضافه شد.`),
      )
    )
      go('employee/' + draft.uid);
  };
  const summary =
    draft && p && d
      ? [
          l(d.name),
          l(nameOf(draft)) + ' · ' + l(p.title),
          [...draft.duties.map((i) => l(p.duties[i])), draft.extra].filter(Boolean).join(t(' · ', '، ')),
          draft.tools.map((k) => l(getService(k).name)).join(' · ') || t('No systems', 'بدون اتصال'),
          grants
            .filter((_, i) => draft.permissions[i])
            .map(l)
            .join(t(' · ', '، ')) || t('No read access', 'بدون دسترسی'),
          [
            l(schedules[draft.schedule]),
            draft.strict
              ? t('Full approval', 'تأیید همه کارها')
              : t('Sensitive actions reviewed', 'تأیید اقدامات حساس'),
            draft.instructions,
          ]
            .filter(Boolean)
            .join(' · '),
        ]
      : [];
  return (
    <Modal
      wide
      className="hire-modal"
      title={t('Hire an AI employee', 'استخدام کارمند هوش مصنوعی')}
      footer={
        <>
          <Button variant="outline" onClick={() => (step ? setStep(step - 1) : open(null))}>
            {step > 0 && <Arrow size={16} back />}
            {step ? t('Back', 'مرحله قبل') : t('Cancel', 'انصراف')}
          </Button>
          <Button
            disabled={!valid || !can('hire')}
            onClick={() => (step === 6 ? finish() : setStep(step + 1))}
          >
            {step === 6 ? (
              <>
                <UserRoundPlus size={18} />
                {t('Confirm & hire', 'تأیید و استخدام')}
              </>
            ) : (
              <>
                {t('Continue', 'ادامه')}
                <Arrow size={17} />
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="stack hire-flow" ref={anchor}>
        <div className="step-list">
          {steps.map((s, i) => (
            <button
              key={i}
              disabled={i >= step}
              aria-current={i === step ? 'step' : undefined}
              className={i === step ? 'current' : i < step ? 'complete' : ''}
              onClick={() => setStep(i)}
            >
              <i>{i < step ? <Check size={15} /> : n(i + 1)}</i>
              <small>{l(s)}</small>
            </button>
          ))}
        </div>
        <div className="spread hire-prompt">
          <h3>{l(prompts[step])}</h3>
          {step > 1 && p ? (
            <div className="row">
              <Avatar size={29} id={p.id} />
              <span className="truncate">{draft ? l(nameOf(draft)) : l(p.name)}</span>
            </div>
          ) : (
            <Pill>{step === 1 && d ? l(d.name) : t('Step 1 of 7', 'گام ۱ از ۷')}</Pill>
          )}
        </div>
        {step === 0 && (
          <div className="hire-depts">
            {departments.map((department, i) => {
              const Icon = deptIcons[i];
              return (
                <button
                  key={i}
                  className={'hire-option row ' + (dept === i ? 'selected' : '')}
                  aria-pressed={dept === i}
                  onClick={() => {
                    if (dept !== i) {
                      setDraft(undefined);
                      setDept(i);
                      setShowAll(false);
                    }
                  }}
                >
                  <span className="tile-icon">
                    <Icon size={21} />
                  </span>
                  <div className="grow">
                    <h4>{l(department.name)}</h4>
                    <small>
                      {n(employees.filter((e) => e.dept === i).length)} {t('AI employees', 'کارمند هوشمند')}
                    </small>
                  </div>
                  <i />
                </button>
              );
            })}
          </div>
        )}
        {step === 1 && (
          <div className="stack tight">
            {employees
              .filter((e) => e.dept === dept)
              .map((e) => (
                <button
                  className={'hire-option row ' + (p?.id === e.id ? 'selected' : '')}
                  aria-pressed={p?.id === e.id}
                  key={e.id}
                  onClick={() => {
                    if (p?.id !== e.id) setDraft(makeStaff(e.id));
                  }}
                >
                  <Avatar id={e.id} size={48} />
                  <div className="grow">
                    <h4>
                      {l(e.name)} <span>· {l(e.title)}</span>
                    </h4>
                    <small>{l(e.about)}</small>
                  </div>
                  <i />
                </button>
              ))}
          </div>
        )}
        {draft && p && d && (
          <>
            {step === 2 && (
              <div className="stack">
                <div className="stack tight">
                  {p.duties.map((v, i) => (
                    <Choice
                      key={i}
                      on={draft.duties.includes(i)}
                      change={() =>
                        setDraft({
                          ...draft,
                          duties: draft.duties.includes(i)
                            ? draft.duties.filter((j) => j !== i)
                            : [...draft.duties, i],
                        })
                      }
                    >
                      {l(v)}
                    </Choice>
                  ))}
                </div>
                <Field label={t('Custom responsibility (optional)', 'مسئولیت اختصاصی (اختیاری)')}>
                  <textarea
                    placeholder={t('Add another responsibility…', 'یک مسئولیت دیگر اضافه کنید…')}
                    maxLength={500}
                    value={draft.extra}
                    onChange={(e) => setDraft({ ...draft, extra: e.target.value })}
                  />
                </Field>
              </div>
            )}
            {step === 3 && (
              <>
                <DemoNote>
                  {t(
                    'Use simulated data for these systems. No real connection is made. You can also continue without a system.',
                    'برای سیستم‌های انتخابی از داده آزمایشی استفاده می‌شود. هیچ اتصال واقعی ایجاد نمی‌شود. می‌توانید بدون اتصال هم ادامه دهید.',
                  )}
                </DemoNote>
                <div className="hire-depts tools">
                  {[
                    ...d.tools,
                    ...(showAll ? integrations.map((i) => i.key).filter((k) => !d.tools.includes(k)) : []),
                  ].map((key) => (
                    <Choice
                      key={key}
                      on={draft.tools.includes(key)}
                      change={() =>
                        setDraft({
                          ...draft,
                          tools: draft.tools.includes(key)
                            ? draft.tools.filter((k) => k !== key)
                            : [...draft.tools, key],
                        })
                      }
                    >
                      <ServiceLogo id={key} />
                      <div>
                        {l(getService(key).name)}
                        <small>
                          {d.tools.includes(key) ? t('Suggested', 'پیشنهادی') : l(getService(key).type)}
                        </small>
                      </div>
                    </Choice>
                  ))}
                </div>
                <Button variant="text" onClick={() => setShowAll(!showAll)}>
                  {showAll
                    ? t('Show suggested only', 'فقط موارد پیشنهادی')
                    : t('Show all integrations', 'نمایش همه اتصال‌ها')}
                  <ChevronDown size={16} />
                </Button>
              </>
            )}
            {step === 4 && <Permissions staff={draft} onChange={setDraft} />}
            {step === 5 && (
              <>
                <Rules staff={draft} onChange={setDraft} />
                <DemoNote small>
                  {t(
                    'Hours and instructions are stored as demo policies. No background jobs run.',
                    'ساعات و دستورها به‌عنوان سیاست نمایشی ذخیره می‌شوند و هیچ فرایند واقعی در پس‌زمینه اجرا نمی‌شود.',
                  )}
                </DemoNote>
              </>
            )}
            {step === 6 && (
              <>
                <div className="row-options summary">
                  {summary.map((s, i) => (
                    <button className="spread" key={i} onClick={() => setStep(i)}>
                      <strong>{l(steps[i])}</strong>
                      <span className="grow break">{s}</span>
                      <Pencil size={14} />
                    </button>
                  ))}
                </div>
                <DemoNote>
                  {t(
                    'This adds an employee and their first tasks to your demo workforce. No payment is taken.',
                    'کارمند و اولین کارهایش به تیم نمایشی شما اضافه می‌شوند. هیچ هزینه‌ای دریافت نخواهد شد.',
                  )}
                </DemoNote>
              </>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
