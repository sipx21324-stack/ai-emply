import { bi, same, type Text } from './catalog';
export type Service = {
  key: string;
  name: Text;
  type: Text;
  description: Text;
  color: string;
  fields: [Text, string][];
};
const address = bi('Server address', 'آدرس سرور');
const unit = bi('Workspace name', 'نام فضای کاری');
const project = bi('Project', 'پروژه');
const ext = bi('SIP extension', 'داخلی SIP');
const dest = bi('Destination', 'مقصد');
const transport = bi('Transport', 'پروتکل انتقال');
const server = bi('PBX server', 'سرور مرکز تلفن');
const pbx: Service = {
  key: 'pbx',
  name: same('Issabel PBX'),
  type: bi('VoIP / PBX', 'تلفن سازمانی'),
  description: bi(
    'Plan an Asterisk-based phone system, call events and AI routing.',
    'مرکز تلفن مبتنی بر استریسک، رویدادها و مسیریابی هوشمند را تنظیم کنید.',
  ),
  color: 'var(--violet-soft)',
  fields: [
    [server, 'pbx.nova.example'],
    [bi('PBX engine', 'موتور مرکز تلفن'), 'Issabel / Asterisk 20'],
    [bi('AMI port', 'درگاه AMI'), '5038'],
    [bi('ARI endpoint', 'نشانی ARI'), 'https://pbx.nova.example:8089/ari'],
  ],
};
export const integrations: Service[] = [
  {
    key: 'accounting',
    name: same('QuickBooks'),
    type: bi('Accounting software', 'نرم‌افزار حسابداری'),
    description: bi(
      'Review invoices, receipts and ledger entries.',
      'فاکتورها، رسیدها و اسناد مالی را بررسی کنید.',
    ),
    color: 'var(--violet-soft)',
    fields: [
      [bi('Company ID', 'شناسه شرکت'), 'NOVA-2026'],
      [bi('Ledger', 'دفتر کل'), 'Main'],
    ],
  },
  {
    key: 'erp',
    name: same('Odoo'),
    type: bi('ERP systems', 'برنامه‌ریزی منابع سازمان'),
    description: bi(
      'Bring order and procurement records into workflows.',
      'اطلاعات سفارش و خرید را در گردش کار به کار بگیرید.',
    ),
    color: 'var(--violet-soft)',
    fields: [
      [address, 'erp.nova.example'],
      [bi('Database name', 'نام پایگاه داده'), 'nova'],
    ],
  },
  {
    key: 'crm',
    name: same('Salesforce'),
    type: bi('CRM platforms', 'مدیریت ارتباط با مشتری'),
    description: bi(
      'Map sales opportunities to customer records.',
      'فرصت‌های فروش را با پرونده‌های مشتری تطبیق دهید.',
    ),
    color: 'var(--ice)',
    fields: [
      [unit, 'Nova'],
      [bi('Object', 'نوع داده'), 'Contact'],
    ],
  },
  {
    key: 'inventory',
    name: same('Zoho Inventory'),
    type: bi('Inventory management', 'مدیریت موجودی'),
    description: bi(
      'Monitor stock movements across warehouses.',
      'ورود و خروج کالا را در انبارها رصد کنید.',
    ),
    color: 'var(--violet-high)',
    fields: [
      [bi('Organization ID', 'شناسه سازمان'), 'NV-0301'],
      [bi('Warehouse', 'انبار'), 'WH-01'],
    ],
  },
  pbx,
  {
    key: 'mail',
    name: bi('Email', 'ایمیل'),
    type: bi('Mail servers', 'سرورهای ایمیل'),
    description: bi(
      'Review inbound messages and prepare draft replies.',
      'پیام‌های دریافتی را مرور و پاسخ‌ها را آماده کنید.',
    ),
    color: 'var(--violet-high)',
    fields: [
      [bi('IMAP host', 'میزبان IMAP'), 'mail.nova.example'],
      [bi('Mailbox', 'صندوق پستی'), 'support@nova.example'],
    ],
  },
  {
    key: 'sheets',
    name: same('Google Workspace'),
    type: bi('Productivity', 'بهره‌وری'),
    description: bi(
      'Work with Sheets, Calendar and shared documents.',
      'با تقویم، اسناد مشترک و گوگل شیت کار کنید.',
    ),
    color: 'var(--blue-soft)',
    fields: [
      [unit, 'Nova'],
      [bi('Drive folder', 'پوشه درایو'), 'Team'],
    ],
  },
  {
    key: 'office',
    name: same('Microsoft 365'),
    type: bi('Collaboration', 'همکاری تیمی'),
    description: bi(
      'Coordinate team calendars and SharePoint files.',
      'تقویم‌های تیمی و اسناد شیرپوینت را هماهنگ کنید.',
    ),
    color: 'var(--violet-lit)',
    fields: [
      [bi('Tenant ID', 'شناسه سازمان'), 'nova.example'],
      [bi('Site', 'سایت'), 'Team'],
    ],
  },
  {
    key: 'store',
    name: same('Shopify'),
    type: bi('E-commerce', 'فروشگاه آنلاین'),
    description: bi(
      'Review products, orders and fulfillment status.',
      'کالاها، سفارش‌ها و وضعیت ارسال را پیگیری کنید.',
    ),
    color: 'var(--violet-soft)',
    fields: [
      [bi('Shop domain', 'دامنه فروشگاه'), 'shop.nova.example'],
      [bi('Catalog', 'کاتالوگ'), 'Main'],
    ],
  },
  {
    key: 'database',
    name: same('PostgreSQL'),
    type: bi('Databases', 'پایگاه‌های داده'),
    description: bi(
      'Scope read-only queries to selected views.',
      'خواندن داده را به نماهای مجاز محدود کنید.',
    ),
    color: 'var(--arctic)',
    fields: [
      [address, 'db.nova.example'],
      [bi('Read-only view', 'نمای فقط خواندنی'), 'reports'],
    ],
  },
  {
    key: 'api',
    name: same('REST API'),
    type: bi('Developer tools', 'ابزار توسعه‌دهندگان'),
    description: bi(
      'Define a custom endpoint for business data.',
      'نشانی سرویس اختصاصی داده‌های کسب‌وکار را تعریف کنید.',
    ),
    color: 'var(--violet-soft)',
    fields: [
      [bi('Base URL', 'نشانی پایه'), 'https://api.nova.example'],
      [project, 'Analytics'],
    ],
  },
  {
    key: 'webhook',
    name: bi('Webhooks', 'وب‌هوک‌ها'),
    type: bi('Automation', 'خودکارسازی'),
    description: bi(
      'Map activity events to incoming workflows.',
      'رویدادهای فعالیت را به گردش کار متصل کنید.',
    ),
    color: 'var(--violet-lit)',
    fields: [
      [bi('Target URL', 'نشانی مقصد'), 'https://nova.example/events'],
      [bi('Event', 'رویداد'), 'task.completed'],
    ],
  },
  {
    key: 'slack',
    name: same('Slack'),
    type: bi('Team messaging', 'پیام‌رسان تیمی'),
    description: bi(
      'Route approval notifications into a team channel.',
      'اعلان‌های تأیید را به کانال تیمی هدایت کنید.',
    ),
    color: 'var(--violet-soft)',
    fields: [
      [unit, 'Nova'],
      [bi('Channel', 'کانال'), '#approvals'],
    ],
  },
  {
    key: 'asterisk',
    name: same('Asterisk'),
    type: bi('Telephony engine', 'موتور تلفنی'),
    description: bi(
      'Model call control with AMI, ARI and RTP.',
      'کنترل تماس را با AMI، ARI و RTP طراحی کنید.',
    ),
    color: 'var(--ice)',
    fields: [
      [server, 'pbx.nova.example'],
      [bi('Stasis application', 'برنامه Stasis'), 'voice-demo'],
      [bi('Media', 'رسانه'), 'RTP'],
    ],
  },
];
const tel = bi('Telephony', 'تلفن سازمانی');
function node(key: string, name: Text, description: Text, fields: Service['fields']): Service {
  return { key, name, description, fields, type: tel, color: 'var(--violet-soft)' };
}
export const infrastructure: Service[] = [
  pbx,
  integrations[13],
  node('sip', same('SIP Trunk'), bi('Carrier signaling and transport.', 'سیگنالینگ و انتقال اپراتور.'), [
    [address, 'sip.provider.example'],
    [bi('Port', 'درگاه'), '5061'],
    [transport, 'TLS'],
  ]),
  node(
    'extensions',
    bi('SIP extensions', 'داخلی‌های SIP'),
    bi('Internal endpoints and voice mail.', 'داخلی‌ها و صندوق صوتی.'),
    [
      [bi('Reception', 'پذیرش'), '100'],
      [bi('Sales', 'فروش'), '201'],
      [bi('Support', 'پشتیبانی'), '202'],
      [bi('Accounting', 'حسابداری'), '203'],
    ],
  ),
  node(
    'routing',
    bi('Call routing', 'مسیریابی تماس'),
    bi('Inbound routes and fallback.', 'مسیر ورودی و مسیر جایگزین.'),
    [
      [bi('Inbound number (DID)', 'شماره ورودی (DID)'), '555-0100'],
      [dest, 'IVR-1'],
      [bi('Fallback', 'جایگزین'), '202'],
    ],
  ),
  node(
    'ivr',
    bi('IVR menu', 'منوی تلفن گویا'),
    bi('Keypad options and destinations.', 'کلیدها و مقصدهای پاسخ‌گویی.'),
    [
      [bi('Menu ID', 'شناسه منو'), 'IVR-1'],
      [bi('Press 1', 'کلید ۱'), '201'],
      [bi('Press 2', 'کلید ۲'), '202'],
      [bi('Timeout (sec)', 'انتظار (ثانیه)'), '10'],
    ],
  ),
  node(
    'queue',
    bi('Call queues', 'صف‌های تماس'),
    bi('Agents, strategy and wait times.', 'کارشناس‌ها، راهبرد و زمان انتظار.'),
    [
      [bi('Queue', 'صف'), '600'],
      [bi('Agent extensions', 'داخلی کارشناسان'), '201, 202'],
      [bi('Strategy', 'روش توزیع'), 'Round robin'],
      [bi('Max wait (sec)', 'حداکثر انتظار (ثانیه)'), '60'],
    ],
  ),
  node(
    'recording',
    bi('Recording settings', 'تنظیمات ضبط مکالمه'),
    bi('Consent, retention and media.', 'رضایت تماس‌گیرنده، زمان نگهداری و رسانه.'),
    [
      [bi('Consent prompt', 'پیام کسب رضایت'), 'consent.wav'],
      [bi('Retention (days)', 'نگهداری (روز)'), '30'],
      [bi('Format', 'قالب'), 'WAV'],
    ],
  ),
  node(
    'airoute',
    bi('AI voice routing', 'مسیریابی صوتی هوشمند'),
    bi('ARI media bridge and human handoff.', 'پل رسانه ARI و ارجاع به کارشناس.'),
    [
      [ext, '100'],
      [bi('RTP media endpoint', 'مقصد رسانه RTP'), 'voice.nova.example:12000'],
      [bi('Human fallback', 'داخلی کارشناس'), '202'],
    ],
  ),
];
export const getService = (key: string) =>
  [...integrations, ...infrastructure].find((i) => i.key === key) ?? integrations[0];
export const voiceSkills = [
  bi('Answer incoming calls', 'پاسخ به تماس‌های ورودی'),
  bi('Detect Persian and English', 'تشخیص فارسی و انگلیسی'),
  bi('Answer common questions', 'پاسخ به پرسش‌های رایج'),
  bi('Identify callers', 'شناسایی تماس‌گیرنده'),
  bi('Read authorized CRM data', 'مشاهده اطلاعات مجاز مشتری'),
  bi('Share company information', 'ارائه اطلاعات شرکت'),
  bi('Transfer to human agents', 'انتقال به کارشناس انسانی'),
  bi('Request appointments', 'ثبت درخواست جلسه'),
  bi('Save call summaries', 'ثبت خلاصه تماس'),
  bi('Create CRM follow-ups', 'ایجاد پیگیری در CRM'),
];
export const connectionNames = [
  bi('Not configured', 'تنظیم نشده'),
  bi('Configured', 'تنظیم شده'),
  bi('Simulated', 'شبیه‌سازی‌شده'),
];
