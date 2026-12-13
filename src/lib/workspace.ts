import { z } from 'zod';
import { bi, same, getPerson, departments, roles, type Text } from './catalog';
import { getService, integrations, infrastructure, voiceSkills } from './services';

const str = z.string().trim().max(2000);
const short = z.string().trim().max(120);
const title = z.object({ en: str.min(1), fa: str.min(1) });
const id = z.string().regex(/^[a-z0-9-]{1,40}$/i);
const index = (max: number) => z.number().int().min(0).max(max);
const staffSchema = z.object({
  uid: id,
  person: index(26),
  copy: index(100).optional(),
  alias: short,
  duties: z.array(index(2)).max(3),
  extra: str,
  tools: z.array(z.string().refine((k) => integrations.some((i) => i.key === k))).max(14),
  permissions: z.array(z.boolean()).length(4),
  schedule: index(2),
  instructions: str,
  knowledge: str,
  paused: z.boolean(),
  strict: z.boolean(),
});
const contactSchema = z.object({
  id,
  name: title,
  company: title,
  phone: short,
  email: short,
  stage: index(3),
  segment: index(2),
  value: z.number().min(0).max(1000000000),
});
const voiceSchema = z.object({
  lang: index(2),
  greeting: title,
  transfer: short.min(1),
  skills: z.array(z.boolean()).length(voiceSkills.length),
  hours: index(2),
});
const taskSchema = z.object({
  id,
  uid: id,
  title,
  review: z.boolean(),
  contact: id.optional(),
  due: z
    .string()
    .regex(/^\d{10,13}$/)
    .optional(),
});
export const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hire'), staff: staffSchema }),
  z.object({ type: z.literal('adjust'), staff: staffSchema }),
  z.object({ type: z.literal('assign'), task: taskSchema }),
  z.object({
    type: z.literal('review'),
    id,
    choice: z.enum(['approve', 'reject', 'escalate', 'complete']),
  }),
  z.object({ type: z.literal('chat'), uid: id, id, message: title }),
  z.object({ type: z.literal('contact'), contact: contactSchema }),
  z.object({ type: z.literal('note'), id, note: z.union([str.min(1), title]) }),
  z.object({
    type: z.literal('config'),
    key: short.refine((k) => [...integrations, ...infrastructure].some((i) => i.key === k)),
    mode: index(2),
    values: z.array(short).max(6),
  }),
  z.object({ type: z.literal('voice'), voice: voiceSchema }),
  z.object({ type: z.literal('company'), name: short.min(1), owner: short.min(1) }),
  z.object({ type: z.literal('role'), role: index(2) }),
  z.object({ type: z.literal('plan'), plan: index(3) }),
]);
export type Staff = z.infer<typeof staffSchema>;
export type Contact = z.infer<typeof contactSchema>;
export type VoiceConfig = z.infer<typeof voiceSchema>;
export type Action = z.infer<typeof actionSchema>;
export type TaskStatus = 'todo' | 'done' | 'approval' | 'rejected' | 'human';
export type Task = z.infer<typeof taskSchema> & { status: TaskStatus; at: number; result?: Text };
export type Audit = {
  at: number;
  label: Text;
  detail: Text;
  uid?: string;
  contact?: string;
  role: number;
  actor?: string;
};
export type Chat = { uid: string; at: number; message: Text; reply: Text; id: string };
export type Workspace = {
  company: Text;
  owner: Text;
  role: number;
  team: Staff[];
  tasks: Task[];
  chats: Chat[];
  contacts: Contact[];
  logs: Audit[];
  services: Record<string, { mode: number; values: string[] }>;
  voice: VoiceConfig;
  plan: number;
};
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export function nameOf(staff: Staff) {
  if (staff.alias) return same(staff.alias);
  const name = getPerson(staff.person).name;
  return staff.copy && staff.copy > 1
    ? bi(`${name.en} · ${staff.copy}`, `${name.fa} · ${staff.copy.toLocaleString('fa-IR')}`)
    : name;
}
export const staffDefaults = (person: number, uid: string): Staff => {
  const p = getPerson(person);
  return {
    uid,
    person,
    alias: '',
    duties: [0, 1, 2],
    extra: '',
    tools: departments[p.dept].tools.slice(),
    permissions: [true, true, [3, 4, 6, 7].includes(p.dept), false],
    schedule: 0,
    paused: false,
    strict: false,
    instructions: '',
    knowledge: '',
  };
};
export const defaultVoice: VoiceConfig = {
  lang: 0,
  hours: 0,
  skills: voiceSkills.map(() => true),
  transfer: '202',
  greeting: bi(
    'Welcome to Nova. I’m Arman, your AI receptionist. How can I help?',
    'به شرکت نُوا خوش آمدید. من آرمان هستم، منشی هوشمند شما. چطور می‌توانم کمک کنم؟',
  ),
};
export const defaultContacts: Contact[] = [
  {
    id: 'c1',
    name: bi('Amir Karimi', 'امیر کریمی'),
    company: bi('Atlas Group', 'گروه اطلس'),
    stage: 2,
    segment: 0,
    value: 12600,
  },
  {
    id: 'c2',
    name: bi('Sam Rad', 'سام راد'),
    company: bi('Horizon Trade', 'بازرگانی افق'),
    stage: 3,
    segment: 1,
    value: 4800,
  },
  {
    id: 'c3',
    name: bi('Reza Sadeghi', 'رضا صادقی'),
    company: bi('Fara Systems', 'فرا سیستم'),
    stage: 3,
    segment: 0,
    value: 8100,
  },
  {
    id: 'c4',
    name: bi('Neda Bahar', 'ندا بهار'),
    company: bi('Bahar Studio', 'استودیو بهار'),
    stage: 1,
    segment: 1,
    value: 2400,
  },
  {
    id: 'c5',
    name: bi('Sara Moradi', 'سارا مرادی'),
    company: bi('Lumen', 'لومن'),
    stage: 0,
    segment: 2,
    value: 720,
  },
  {
    id: 'c6',
    name: bi('Ali Nouri', 'علی نوری'),
    company: bi('Delta Supply', 'تأمین دلتا'),
    stage: 2,
    segment: 0,
    value: 9600,
  },
  {
    id: 'c7',
    name: bi('Maryam Zand', 'مریم زند'),
    company: bi('Zand Store', 'فروشگاه زند'),
    stage: 1,
    segment: 2,
    value: 1850,
  },
].map((v, i) => ({
  ...v,
  email: `${v.name.en.split(' ')[0].toLowerCase()}@${['atlas', 'horizon', 'fara', 'bahar', 'lumen', 'delta', 'zand'][i]}.example`,
  phone: `+1 202 555 010${i + 1}`,
}));

export function seed(now = 0): Workspace {
  const team = [0, 1, 2, 3].map((i) => staffDefaults(i, String(i)));
  const tasks: Task[] = [
    {
      id: 's1',
      uid: '2',
      title: bi('Approve a 12% discount for Atlas', 'تأیید تخفیف ۱۲ درصدی برای اطلس'),
      status: 'approval',
      review: true,
      contact: 'c1',
      at: now - 240000,
    },
    {
      id: 's2',
      uid: '0',
      title: bi('Reconcile October invoices', 'مغایرت‌گیری فاکتورهای مهر'),
      status: 'done',
      review: false,
      at: now - 660000,
    },
    {
      id: 's3',
      uid: '1',
      title: bi('Check low-stock items', 'بررسی کالاهای رو به اتمام'),
      status: 'todo',
      review: false,
      at: now - 1140000,
    },
    {
      id: 's4',
      uid: '3',
      title: bi('Prepare meeting schedule', 'تنظیم برنامه جلسات'),
      status: 'done',
      review: false,
      at: now - 1860000,
    },
    {
      id: 's5',
      uid: '0',
      title: bi('Review supplier payment request', 'بررسی درخواست پرداخت به تأمین‌کننده'),
      status: 'approval',
      review: true,
      at: now - 2160000,
    },
    {
      id: 's6',
      uid: '2',
      title: bi('Analyze weekly sales', 'تحلیل فروش هفتگی'),
      status: 'done',
      review: false,
      at: now - 2760000,
    },
    {
      id: 's7',
      uid: '3',
      title: bi('Schedule a callback with Fara', 'هماهنگی تماس مجدد با فرا سیستم'),
      contact: 'c3',
      status: 'todo',
      review: false,
      at: now - 3360000,
    },
    {
      id: 's8',
      uid: '1',
      title: bi('Update the inventory report', 'به‌روزرسانی گزارش انبار'),
      status: 'done',
      review: false,
      at: now - 3660000,
    },
    ...team.map(
      (s, i): Task => ({
        id: 'base' + i,
        uid: s.uid,
        title: getPerson(i).duties[0],
        review: false,
        status: 'todo',
        at: now - 4000000 - i * 60000,
      }),
    ),
  ];
  const logs: Audit[] = tasks.map((t) => ({
    at: t.at,
    uid: t.uid,
    contact: t.contact,
    role: 1,
    label:
      t.status === 'approval'
        ? bi('Approval requested', 'درخواست تأیید')
        : t.status === 'done'
          ? bi('Task completed', 'کار تکمیل شد')
          : bi('Task assigned', 'واگذاری کار'),
    detail: t.title,
  }));
  defaultContacts.forEach((c, i) =>
    logs.push({
      at: now - (i + 1) * 86400000,
      role: 0,
      label: bi('Contact created', 'ثبت مخاطب'),
      detail: c.name,
      contact: c.id,
    }),
  );
  return {
    company: bi('Nova Group', 'گروه نُوا'),
    owner: bi('Parsa Rad', 'پارسا راد'),
    role: 0,
    team,
    tasks,
    contacts: structuredClone(defaultContacts),
    logs,
    chats: [],
    services: Object.fromEntries(
      [...integrations, ...infrastructure].map((i) => [
        i.key,
        {
          mode: ['pbx', 'accounting', 'crm', 'inventory', 'asterisk', 'airoute'].includes(i.key)
            ? 2
            : ['sheets', 'mail', 'extensions', 'sip', 'ivr'].includes(i.key)
              ? 1
              : 0,
          values: i.fields.map((f) => f[1]),
        },
      ]),
    ),
    voice: structuredClone(defaultVoice),
    plan: 1,
  };
}
export const isReview = (status: TaskStatus) => status === 'approval' || status === 'human';
export function staffStatus(s: Staff, w: Workspace) {
  if (s.paused) return 'paused';
  const assigned = w.tasks.filter((t) => t.uid === s.uid);
  const reviewing = assigned.some((t) => isReview(t.status));
  if (reviewing && (s.strict || s.person === 2 || !assigned.some((t) => t.status === 'todo')))
    return 'waiting';
  if (s.schedule === 2) return 'ready';
  if (s.person === 3 || s.person === 24) return 'call';
  return 'working';
}
export const statusLabels = {
  working: bi('Working', 'در حال کار'),
  waiting: bi('Awaiting approval', 'در انتظار تأیید'),
  call: bi('On call', 'در تماس'),
  paused: bi('Paused', 'متوقف'),
  ready: bi('Available', 'آماده به کار'),
};
export const taskLabels = {
  todo: bi('Pending', 'در انتظار انجام'),
  approval: bi('Approval needed', 'نیازمند تأیید'),
  human: bi('Escalated to owner', 'ارجاع به مالک'),
  rejected: bi('Rejected', 'رد شده'),
  done: bi('Completed', 'تکمیل شده'),
};
export const ownerOnly = (type: Action['type']) =>
  ['hire', 'adjust', 'config', 'voice', 'company', 'plan'].includes(type);
export const permitted = (role: number, type: Action['type']) =>
  type === 'role' || role === 0 || (role === 1 && !ownerOnly(type));
export const restricted = (s: string) =>
  /delete|erase|remove|pay(ment|ments|roll)?\b|wire\b|transfer|send\b|publish|close account|approve|refund|purchase|terminate|withdraw|disburse|authorize|buy\b|cancel|overwrite|sign contract|move funds|تراکنش|حواله|پول|تخفیف|بازپرداخت|فسخ|irreversible|حذف|پاک کن|پرداخت|انتقال|واریز|برداشت|خرید|ارسال|بفرست|ببند|بپرداز|تایید|تأیید|اخراج|تسویه|لغو|منتشر/i.test(
    s,
  );
export function respond(text: Text, staff: Staff, w: Workspace) {
  const p = getPerson(staff.person);
  const q = text.en + ' ' + text.fa;
  const customer = /contact|crm|customer|مشتری|مخاطب/i.test(q);
  const unsafe = restricted(q) || staff.strict;
  if (unsafe)
    return {
      review: true,
      reply: bi(
        'I placed this request in the human approval queue. No change or transaction has been made.',
        'درخواست را برای تأیید به مدیر ارجاع دادم. هیچ تغییر یا تراکنشی انجام نشده است.',
      ),
    };
  if ((customer && !staff.permissions[2]) || (!customer && !staff.permissions[0]))
    return {
      reply: bi(
        'I don’t have permission to read that information. An owner can update my access in the workspace.',
        'اجازه مشاهده این اطلاعات را ندارم. مالک می‌تواند دسترسی مرا در تنظیمات کارمند تغییر دهد.',
      ),
    };
  if (
    (/draft|پیش‌نویس|پیش نویس/i.test(q) && !staff.permissions[1]) ||
    (/reply|پاسخ/i.test(q) && !staff.permissions[3])
  )
    return {
      reply: bi(
        'Drafting is disabled in my permissions. Ask the workspace owner to review my access.',
        'امکان تهیه پیش‌نویس در دسترسی‌های من غیرفعال است. لطفاً از مالک بخواهید سطح دسترسی را بررسی کند.',
      ),
    };
  if (customer) {
    const match =
      w.contacts.find(
        (c) =>
          q.toLowerCase().includes(c.name.en.toLowerCase()) ||
          q.includes(c.name.fa) ||
          q.includes(c.company.fa) ||
          q.toLowerCase().includes(c.company.en.toLowerCase()),
      ) ??
      w.contacts.find((c) => c.stage === 2) ??
      w.contacts[0];
    return {
      review: false,
      reply: bi(
        `I reviewed ${w.contacts.length} authorized CRM records. ${match.name.en} at ${match.company.en}: ${match.email}. I suggest reviewing their recent activity before following up.`,
        `تعداد ${w.contacts.length.toLocaleString('fa')} پرونده مجاز را مرور کردم. ${match.name.fa} از ${match.company.fa}، ${match.email}. پیشنهاد می‌کنم پیش از پیگیری، تاریخچه تعامل‌ها را ببینید.`,
      ),
    };
  }
  if (/^(hi|hello|thanks|سلام|ممنون|درود)[ !؟.،]*$/i.test(text.en))
    return {
      reply: bi(
        `Hello! I’m ${nameOf(staff).en}. I can help with ${p.skills[0].en.toLowerCase()}. What would you like me to review?`,
        `سلام! من ${nameOf(staff).fa} هستم. در زمینه ${p.skills[0].fa} می‌توانم کمکتان کنم. چه چیزی را بررسی کنم؟`,
      ),
    };
  if (/knowledge|policy|دانش|دستورالعمل/i.test(q) && staff.knowledge)
    return {
      reply: bi('From my knowledge base: ' + staff.knowledge, 'طبق پایگاه دانش من: ' + staff.knowledge),
    };
  if (staff.person === 0 && /reconcile|bank|بانک|مغایرت/i.test(q))
    return {
      review: false,
      reply: bi(
        'I matched 86 of 88 statement lines. Two deposits are missing references, so I flagged them for review without changing the ledger.',
        '۸۶ ردیف از ۸۸ ردیف گردش حساب تطبیق داشت. دو واریزی بدون شناسه را برای بررسی مشخص کردم و تغییری در دفتر کل ندادم.',
      ),
    };
  if (staff.person === 0 && /invoice|فاکتور/i.test(q))
    return {
      review: false,
      reply: bi(
        'I compared 48 invoices and flagged two similar references, INV-108 and INV-180. Both records remain unchanged.',
        '۴۸ فاکتور را بررسی کردم. دو شناسه مشابه ۱۰۸ و ۱۸۰ برای بررسی مشخص شدند. هر دو سند بدون تغییر باقی مانده‌اند.',
      ),
    };
  if (staff.person === 1 && /replenish|reorder|سفارش مجدد/i.test(q))
    return {
      review: false,
      reply: bi(
        'Proposed restock: 16 hubs, 13 cables and 18 adapters to restore 20 units per item. No order was sent.',
        'برای رسیدن به موجودی ۲۰ عدد، سفارش ۱۶ هاب، ۱۳ کابل و ۱۸ مبدل پیشنهاد می‌شود. هیچ سفارشی ارسال نشد.',
      ),
    };
  if (staff.person === 2 && /week|هفتگی/i.test(q))
    return {
      review: false,
      reply: bi(
        'This week, 64 of 256 prospects converted. The strongest channel was direct sales. I recommend following up on open proposals.',
        'این هفته از ۲۵۶ مشتری بالقوه، ۶۴ نفر خرید کردند. فروش مستقیم بهترین کانال بود. پیشنهاد می‌کنم پیشنهادهای باز را پیگیری کنید.',
      ),
    };
  if (staff.person === 3 && /meeting|جلس/i.test(q))
    return {
      review: false,
      reply: bi(
        'I found three appointment requests. Two time slots are open: tomorrow at 10:00 and 14:30. No invitations were sent.',
        'سه درخواست جلسه پیدا کردم. دو زمان آزاد برای فردا وجود دارد: ۱۰ و ۱۴:۳۰. دعوت‌نامه‌ای ارسال نشده است.',
      ),
    };
  if (/^(what can you do|help|capabilities|وظایف|چه کاری|کمک)/i.test(text.en))
    return {
      reply: bi(
        `My assigned responsibilities: ${staff.duties
          .map((i) => p.duties[i].en)
          .concat(staff.extra)
          .filter(Boolean)
          .join('; ')}.`,
        `مسئولیت‌های من: ${staff.duties
          .map((i) => p.duties[i].fa)
          .concat(staff.extra)
          .filter(Boolean)
          .join('، ')}.`,
      ),
    };
  return { review: false, reply: p.result };
}

// All mutations, including demo commands, go through this reducer on the client and server.
// No adapter is allowed to make external calls or perform transactions here.
export function apply(current: Workspace, action: Action, now: number): Workspace {
  const a = actionSchema.parse(action);
  if (!permitted(current.role, a.type)) throw Error('denied');
  const w = structuredClone(current);
  const log = (label: Text, detail: Text, uid?: string, contact?: string) =>
    w.logs.unshift({ label, detail, uid, contact, at: now, role: current.role });
  const employee = (uid: string) => {
    const s = w.team.find((s) => s.uid === uid);
    if (!s) throw Error('missing');
    return s;
  };
  const place = (task: z.infer<typeof taskSchema>, done = false, result?: Text) => {
    const s = employee(task.uid);
    if (s.paused || w.tasks.some((t) => t.id === task.id)) throw Error('unavailable');
    if (task.contact && (!s.permissions[2] || !w.contacts.some((c) => c.id === task.contact)))
      throw Error('denied');
    const review = task.review || s.strict || restricted(task.title.fa + ' ' + task.title.en);
    w.tasks.unshift({
      ...task,
      at: now,
      review,
      status: review ? 'approval' : done ? 'done' : 'todo',
      result,
    });
    log(
      review
        ? bi('Approval requested', 'درخواست تأیید')
        : done
          ? bi('Report prepared', 'گزارش آماده شد')
          : bi('Task assigned', 'واگذاری کار'),
      task.title,
      task.uid,
      task.contact,
    );
  };
  switch (a.type) {
    case 'role':
      w.role = a.role;
      log(bi('Preview role changed', 'تغییر نقش نمایشی'), roles[w.role]);
      break;
    case 'company':
      w.company = same(a.name);
      w.owner = same(a.owner);
      log(bi('Workspace updated', 'به‌روزرسانی فضای کاری'), w.company);
      break;
    case 'plan':
      w.plan = a.plan;
      log(
        bi('Demo plan selected', 'انتخاب طرح نمایشی'),
        same(['Starter', 'Professional', 'Enterprise', 'Custom'][a.plan]),
      );
      break;
    case 'hire': {
      if (w.team.some((s) => s.uid === a.staff.uid) || w.team.length >= 100) throw Error('limit');
      a.staff.copy = w.team.filter((s) => s.person === a.staff.person).length + 1;
      w.team.push(a.staff);
      for (const key of a.staff.tools) w.services[key].mode = 2;
      const p = getPerson(a.staff.person);
      const duties = a.staff.duties.map((d) => p.duties[d]);
      if (a.staff.extra) duties.push(same(a.staff.extra));
      if (!duties.length) throw Error('missing');
      duties.forEach((title, i) =>
        place({ id: a.staff.uid + '-' + i, uid: a.staff.uid, title, review: false }),
      );
      log(bi('AI employee hired', 'استخدام کارمند هوشمند'), p.title, a.staff.uid);
      break;
    }
    case 'adjust': {
      const s = employee(a.staff.uid);
      if (s.person !== a.staff.person) throw Error('denied');
      const paused = s.paused !== a.staff.paused;
      Object.assign(s, a.staff);
      log(
        paused
          ? s.paused
            ? bi('Employee paused', 'توقف کارمند')
            : bi('Employee resumed', 'ادامه فعالیت کارمند')
          : bi('Employee settings updated', 'ویرایش تنظیمات کارمند'),
        nameOf(s),
        s.uid,
      );
      break;
    }
    case 'assign':
      place(a.task);
      break;
    case 'review': {
      const task = w.tasks.find((t) => t.id === a.id);
      if (
        !task ||
        (task.status === 'human' && w.role !== 0) ||
        (!isReview(task.status) && task.status !== 'todo')
      )
        throw Error('denied');
      if (a.choice === 'complete' && (task.review || task.status !== 'todo')) throw Error('denied');
      if (['approve', 'reject'].includes(a.choice) && !isReview(task.status)) throw Error('denied');
      if (a.choice === 'complete') {
        const s = employee(task.uid);
        if (s.paused) throw Error('unavailable');
        const result = respond(task.title, s, w);
        if (result.review || s.strict || (task.contact && !s.permissions[2])) {
          task.review = true;
          task.status = 'approval';
          task.at = now;
          log(bi('Approval requested', 'درخواست تأیید'), task.title, s.uid, task.contact);
          break;
        }
        if (result.review === false) task.result = result.reply;
      }
      task.at = now;
      task.status = a.choice === 'escalate' ? 'human' : a.choice === 'reject' ? 'rejected' : 'done';
      log(
        a.choice === 'approve'
          ? bi('Approved · simulation only', 'تأیید شد · فقط شبیه‌سازی')
          : taskLabels[task.status],
        task.title,
        task.uid,
        task.contact,
      );
      break;
    }
    case 'chat': {
      const s = employee(a.uid);
      if (s.paused) throw Error('unavailable');
      const { review, reply } = respond(a.message, s, w);
      w.chats.push({ uid: s.uid, at: now, message: a.message, reply, id: a.id });
      if (review !== undefined) place({ uid: s.uid, id: a.id, title: a.message, review }, true, reply);
      else log(bi('Employee conversation', 'گفت‌وگو با کارمند'), a.message, s.uid);
      break;
    }
    case 'contact': {
      const old = w.contacts.find((c) => c.id === a.contact.id);
      if (old) Object.assign(old, a.contact);
      else w.contacts.unshift(a.contact);
      log(
        old ? bi('Customer updated', 'ویرایش مشتری') : bi('Contact created', 'ثبت مخاطب'),
        a.contact.name,
        undefined,
        a.contact.id,
      );
      break;
    }
    case 'note':
      if (!w.contacts.some((c) => c.id === a.id)) throw Error('missing');
      log(
        bi('Interaction recorded', 'ثبت تعامل'),
        typeof a.note === 'string' ? same(a.note) : a.note,
        undefined,
        a.id,
      );
      break;
    case 'voice':
      w.voice = a.voice;
      log(bi('Receptionist configured', 'تنظیم منشی تلفنی'), getPerson(24).name);
      break;
    case 'config': {
      const svc = getService(a.key);
      if (svc.fields.length !== a.values.length || (a.mode > 0 && a.values.some((s) => !s)))
        throw Error('missing');
      w.services[a.key] = { mode: a.mode, values: a.values };
      log(
        a.mode === 0
          ? bi('Configuration removed', 'حذف پیکربندی')
          : a.mode === 1
            ? bi('Settings saved', 'ذخیره تنظیمات')
            : bi('Connection simulated', 'شبیه‌سازی اتصال'),
        svc.name,
      );
      break;
    }
  }
  w.logs = w.logs.slice(0, 600);
  w.chats = w.chats.slice(-400);
  return w;
}
export const doneCount = (s: Staff, w: Workspace) =>
  ([322, 279, 251, 428][Number(s.uid)] ?? 0) +
  w.tasks.filter((t) => t.uid === s.uid && t.status === 'done').length;
