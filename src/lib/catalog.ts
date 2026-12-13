export type Lang = 'fa' | 'en';
export type Text = { en: string; fa: string };
export const bi = (en: string, fa: string): Text => ({ en, fa });
export const same = (s: string) => bi(s, s);
export const list = (en: string, fa: string) => en.split('|').map((s, i) => bi(s, fa.split('|')[i]));

export const departments = [
  {
    name: bi('Accounting', 'حسابداری'),
    tools: ['accounting', 'sheets'],
    kpi: list('Reconciliation accuracy|Processing time', 'دقت تطبیق اسناد|زمان پردازش'),
    scope: bi('Invoices and journal entries', 'فاکتورها و اسناد حسابداری'),
  },
  {
    name: bi('Finance', 'امور مالی'),
    tools: ['erp', 'accounting'],
    kpi: list('Forecast accuracy|Budget variance', 'دقت پیش‌بینی|انحراف از بودجه'),
    scope: bi('Budgets and statements', 'بودجه و صورت‌های مالی'),
  },
  {
    name: bi('Inventory', 'انبار و تدارکات'),
    tools: ['inventory', 'erp'],
    kpi: list('Stock accuracy|Shortage alerts', 'دقت موجودی|هشدارهای کمبود'),
    scope: bi('Products and stock levels', 'کالاها و سطح موجودی'),
  },
  {
    name: bi('Sales', 'فروش'),
    tools: ['crm', 'mail'],
    kpi: list('Conversion rate|Qualified leads', 'نرخ تبدیل|سرنخ‌های معتبر'),
    scope: bi('Opportunities and contacts', 'فرصت‌ها و مخاطبان'),
  },
  {
    name: bi('Customer Service', 'خدمات مشتریان'),
    tools: ['crm', 'pbx'],
    kpi: list('First response time|Customer satisfaction', 'زمان اولین پاسخ|رضایت مشتری'),
    scope: bi('Support tickets and contacts', 'درخواست‌ها و مخاطبان'),
  },
  {
    name: bi('Human Resources', 'منابع انسانی'),
    tools: ['office', 'mail'],
    kpi: list('Requests resolved|Review time', 'درخواست‌های پاسخ‌داده‌شده|زمان بررسی'),
    scope: bi('Staff directory and policies', 'فهرست کارکنان و آیین‌نامه‌ها'),
  },
  {
    name: bi('Marketing', 'بازاریابی'),
    tools: ['crm', 'sheets'],
    kpi: list('Engagement rate|Marketing leads', 'نرخ تعامل|سرنخ‌های بازاریابی'),
    scope: bi('Campaigns and segments', 'کمپین‌ها و بخش‌بندی مشتریان'),
  },
  {
    name: bi('Telecommunication', 'ارتباطات تلفنی'),
    tools: ['pbx', 'crm'],
    kpi: list('Answer rate|Call quality', 'نرخ پاسخ‌گویی|کیفیت تماس'),
    scope: bi('Calls and extensions', 'تماس‌ها و داخلی‌ها'),
  },
];

export type Person = {
  id: number;
  dept: number;
  name: Text;
  role: Text;
  title: Text;
  about: Text;
  skills: Text[];
  duties: Text[];
  result: Text;
};
function person(
  id: number,
  dept: number,
  name: Text,
  role: Text,
  about: Text,
  skills: Text[],
  duties: Text[],
  result: Text,
): Person {
  return {
    id,
    dept,
    name,
    role,
    title: bi('AI ' + role.en, role.fa + ' هوشمند'),
    about,
    skills,
    duties,
    result,
  };
}
export const employees: Person[] = [
  person(
    0,
    0,
    bi('Sarah', 'سارا'),
    bi('Accountant', 'حسابدار'),
    bi(
      'Reconciles your books and prepares financial reports for review.',
      'اسناد مالی را تطبیق می‌دهد و گزارش‌های حسابداری را برای بررسی آماده می‌کند.',
    ),
    list('Bookkeeping|Reconciliation|Reporting', 'ثبت اسناد|مغایرت‌گیری|گزارش‌گیری'),
    list(
      'Prepare the monthly financial report|Reconcile bank statements|Flag duplicate invoices',
      'تهیه گزارش مالی این ماه|تطبیق گردش حساب بانکی|شناسایی فاکتورهای تکراری',
    ),
    bi(
      'The monthly draft is ready. Revenue is up 8% and expenses are up 3%. I flagged two invoices for your review. No entries were posted.',
      'پیش‌نویس گزارش ماه آماده است. درآمد ۸٪ و هزینه‌ها ۳٪ افزایش داشته‌اند. دو فاکتور برای بررسی مشخص کردم. هیچ سندی ثبت نشد.',
    ),
  ),
  person(
    4,
    0,
    bi('Maya', 'مایا'),
    bi('Accounts Payable Specialist', 'کارشناس حساب‌های پرداختنی'),
    bi(
      'Checks supplier bills against orders and tracks due dates.',
      'صورتحساب تأمین‌کنندگان را با سفارش‌ها تطبیق می‌دهد و سررسیدها را پیگیری می‌کند.',
    ),
    list('Invoice matching|Aging|Validation', 'تطبیق فاکتور|تحلیل سررسید|اعتبارسنجی'),
    list(
      'Check supplier invoices|List payments due this week|Flag price differences',
      'بررسی فاکتورهای خرید|فهرست پرداخت‌های این هفته|گزارش اختلاف قیمت',
    ),
    bi(
      'Of 21 supplier invoices, 19 match the orders and two need a second look. No payments were sent.',
      'از ۲۱ فاکتور خرید، ۱۹ مورد با سفارش منطبق است و دو مورد نیاز به بررسی دارد. پرداختی انجام نشد.',
    ),
  ),
  person(
    5,
    0,
    bi('Amir', 'امیر'),
    bi('Accounts Receivable Specialist', 'کارشناس حساب‌های دریافتنی'),
    bi(
      'Tracks incoming payments and drafts reminders for overdue accounts.',
      'وصول مطالبات را پیگیری و یادآوری سررسید را آماده می‌کند.',
    ),
    list('Aging|Collections|Matching', 'سررسید|مطالبات|تطبیق'),
    list(
      'Review open balances|Match incoming payments|Draft collection reminders',
      'بررسی مانده‌حساب‌ها|تطبیق واریزی‌ها|تنظیم یادآوری وصول مطالبات',
    ),
    bi(
      'Six receivables are overdue. I prepared reminders for review, ordered by age.',
      'شش فقره مطالبات سررسید گذشته داریم. متن یادآوری را به ترتیب تاریخ برای بررسی آماده کردم.',
    ),
  ),
  person(
    7,
    0,
    bi('Lily', 'لیلی'),
    bi('Financial Analyst', 'تحلیلگر مالی'),
    bi(
      'Explains changes in revenue, margins and operating costs.',
      'تغییرات درآمد، حاشیه سود و هزینه‌های عملیاتی را تحلیل می‌کند.',
    ),
    list('Modeling|Variance|Forecasts', 'مدل‌سازی|تحلیل انحراف|پیش‌بینی'),
    list(
      'Analyze profit margins|Compare expense categories|Prepare a quarterly outlook',
      'تحلیل حاشیه سود|مقایسه گروه‌های هزینه|پیش‌بینی فصل بعد',
    ),
    bi(
      'Gross margin increased by 1.8 points. Shipping was the largest source of cost growth.',
      'حاشیه سود ناخالص ۱٫۸ واحد درصد افزایش یافت. بیشترین رشد هزینه مربوط به حمل‌ونقل بود.',
    ),
  ),
  person(
    6,
    1,
    bi('Daniel', 'دانیال'),
    bi('Finance Manager', 'مدیر مالی'),
    bi(
      'Turns financial statements into operating briefs for management.',
      'از صورت‌های مالی، خلاصه مدیریتی و پیشنهاد عملیاتی تهیه می‌کند.',
    ),
    list('Planning|Risk|Cash management', 'برنامه‌ریزی|ریسک|نقدینگی'),
    list(
      'Prepare a financial brief|Monitor liquidity risk|Review department budgets',
      'تهیه خلاصه وضعیت مالی|پایش ریسک نقدینگی|بررسی بودجه واحدها',
    ),
    bi(
      'Five departments are within budget. I recommend reviewing logistics spending before the next cycle.',
      'پنج واحد در محدوده بودجه هستند. پیشنهاد می‌کنم هزینه لجستیک را پیش از دوره بعد بررسی کنید.',
    ),
  ),
  person(
    9,
    1,
    bi('Nika', 'نیکا'),
    bi('Cash Flow Analyst', 'تحلیلگر جریان نقدی'),
    bi(
      'Forecasts liquidity and highlights upcoming cash gaps.',
      'نقدینگی را پیش‌بینی و کسری احتمالی را زودتر شناسایی می‌کند.',
    ),
    list('Liquidity|Forecasting|Scenarios', 'نقدینگی|پیش‌بینی|سناریوسازی'),
    list(
      'Forecast cash flow|Review recurring costs|Identify potential cash gaps',
      'پیش‌بینی جریان نقدی|بررسی هزینه‌های ثابت|شناسایی کسری نقدینگی',
    ),
    bi(
      'Current receipts cover the next three weeks. Week four depends on two open invoices.',
      'دریافتی‌های فعلی سه هفته آینده را پوشش می‌دهد. هفته چهارم به وصول دو فاکتور وابسته است.',
    ),
  ),
  person(
    8,
    1,
    bi('Owen', 'اوون'),
    bi('Budget Controller', 'کنترل‌کننده بودجه'),
    bi(
      'Tracks budget consumption and alerts owners to overspending.',
      'مصرف بودجه را رصد کرده و پیش از عبور از سقف هزینه هشدار می‌دهد.',
    ),
    list('Budgeting|Alerts|Variance', 'بودجه‌بندی|هشدار|تحلیل انحراف'),
    list(
      'Review budget utilization|Find spending outliers|Draft a budget adjustment',
      'بررسی مصرف بودجه|یافتن هزینه‌های غیرعادی|پیشنهاد اصلاح بودجه',
    ),
    bi(
      'Marketing has used 84% of its budget. Two alerts are ready for review.',
      '۸۴٪ بودجه بازاریابی مصرف شده و دو هشدار آماده بررسی است.',
    ),
  ),
  person(
    1,
    2,
    bi('Alex', 'الکس'),
    bi('Inventory Manager', 'مدیر انبار'),
    bi(
      'Monitors stock levels and flags products that need reordering.',
      'موجودی کالاها را پایش کرده و کمبودها را پیش از اتمام موجودی اعلام می‌کند.',
    ),
    list('Stock control|Demand planning|Alerts', 'کنترل موجودی|برنامه‌ریزی تقاضا|هشدار'),
    list(
      'Check products with low inventory|Draft a replenishment list|Review stock movement',
      'بررسی کالاهای با موجودی کم|تهیه فهرست سفارش مجدد|بررسی گردش موجودی',
    ),
    bi(
      'I checked 326 products. Three are below minimum: USB hubs (4), cables (7) and adapters (2). A reorder draft is ready for review.',
      '۳۲۶ کالا را بررسی کردم. موجودی هاب (۴)، کابل (۷) و مبدل (۲) از حداقل کمتر است. پیش‌نویس سفارش مجدد آماده بررسی است.',
    ),
  ),
  person(
    10,
    2,
    bi('Leo', 'لئو'),
    bi('Warehouse Controller', 'ناظر انبار'),
    bi(
      'Compares physical counts with recorded warehouse movements.',
      'شمارش فیزیکی را با ورود و خروج ثبت‌شده در انبار مقایسه می‌کند.',
    ),
    list('Cycle counts|Tracking|Quality', 'انبارگردانی|ردیابی|کنترل کیفیت'),
    list(
      'Check stock discrepancies|Review inbound shipments|Prepare a cycle count',
      'بررسی مغایرت انبار|کنترل محموله‌های ورودی|آماده‌سازی انبارگردانی',
    ),
    bi(
      'Bay 3 has one count discrepancy. I marked it for a physical recount.',
      'یک مغایرت در قفسه ۳ دیده شد. آن را برای شمارش مجدد علامت زدم.',
    ),
  ),
  person(
    11,
    2,
    bi('Leila', 'لیلا'),
    bi('Procurement Specialist', 'کارشناس خرید'),
    bi(
      'Compares supplier quotes and prepares purchase requests.',
      'پیشنهاد فروشنده‌ها را مقایسه و درخواست خرید آماده می‌کند.',
    ),
    list('Sourcing|Quotations|Lead times', 'تأمین|استعلام قیمت|زمان تحویل'),
    list(
      'Compare supplier quotes|Review delivery times|Draft a purchase request',
      'مقایسه پیشنهاد تأمین‌کنندگان|بررسی زمان تحویل|تهیه درخواست خرید',
    ),
    bi(
      'I compared four quotes. The second offers the shortest delivery window at the target price.',
      'چهار پیشنهاد را مقایسه کردم. پیشنهاد دوم با قیمت هدف، کوتاه‌ترین زمان تحویل را دارد.',
    ),
  ),
  person(
    12,
    3,
    bi('Noah', 'نوآ'),
    bi('Sales Representative', 'کارشناس فروش'),
    bi(
      'Qualifies opportunities and prepares personalized proposals.',
      'فرصت‌های مناسب را شناسایی و پیشنهاد فروش اختصاصی تهیه می‌کند.',
    ),
    list('Discovery|Proposals|CRM', 'نیازسنجی|پیشنهاد فروش|مدیریت مشتری'),
    list(
      'Qualify new opportunities|Draft sales proposals|Review open deals',
      'ارزیابی فرصت‌های جدید|تهیه پیشنهاد فروش|مرور معاملات باز',
    ),
    bi(
      'Three prospects meet the qualification criteria. I drafted a proposal for each.',
      'سه مشتری بالقوه شرایط لازم را دارند. برای هر کدام یک پیشنهاد آماده کردم.',
    ),
  ),
  person(
    2,
    3,
    bi('David', 'دیوید'),
    bi('Sales Supervisor', 'سرپرست فروش'),
    bi(
      'Reviews pipeline performance and helps your team prioritize deals.',
      'عملکرد فروش را تحلیل و فرصت‌های مهم تیم را اولویت‌بندی می‌کند.',
    ),
    list('Pipeline|Coaching|Forecasting', 'قیف فروش|آموزش|پیش‌بینی'),
    list(
      'Analyze today’s sales performance|Check deals needing approval|Review weekly conversion',
      'تحلیل عملکرد فروش امروز|بررسی معاملات نیازمند تأیید|مرور نرخ تبدیل هفتگی',
    ),
    bi(
      'Today the team qualified 12 leads and closed 3 deals. Conversion is 25%. Two proposals still need a manager’s approval.',
      'امروز ۱۲ سرنخ واجد شرایط و ۳ فروش موفق ثبت شد. نرخ تبدیل ۲۵٪ است. دو پیشنهاد هنوز به تأیید مدیر نیاز دارند.',
    ),
  ),
  person(
    13,
    3,
    bi('Tara', 'تارا'),
    bi('Lead Generation Specialist', 'کارشناس جذب سرنخ'),
    bi(
      'Finds promising prospects in authorized customer lists.',
      'از میان فهرست‌های مجاز، مشتریان بالقوه را پیدا و رتبه‌بندی می‌کند.',
    ),
    list('Scoring|Segmentation|Research', 'امتیازدهی|بخش‌بندی|تحقیق'),
    list(
      'Score new leads|Segment prospects|Find duplicate contacts',
      'امتیازدهی به سرنخ‌ها|بخش‌بندی مشتریان بالقوه|یافتن مخاطبان تکراری',
    ),
    bi(
      'Eight leads matched the target segment. I flagged two duplicate profiles without merging them.',
      'هشت سرنخ با گروه هدف هم‌خوانی دارند. دو پروفایل تکراری را بدون ادغام مشخص کردم.',
    ),
  ),
  person(
    14,
    3,
    bi('Aria', 'آریا'),
    bi('Customer Follow-up Specialist', 'کارشناس پیگیری مشتری'),
    bi(
      'Schedules follow-ups and drafts messages using deal history.',
      'براساس سابقه فروش، برنامه پیگیری و پیش‌نویس پیام می‌سازد.',
    ),
    list('Scheduling|Writing|CRM', 'زمان‌بندی|نگارش|مدیریت مشتری'),
    list(
      'List overdue follow-ups|Draft personal replies|Prepare a call schedule',
      'مرور پیگیری‌های عقب‌افتاده|تنظیم پاسخ اختصاصی|تهیه برنامه تماس',
    ),
    bi(
      'Four follow-ups are due today. I prioritized the two with unanswered proposals.',
      'چهار پیگیری امروز سررسید می‌شود. دو پیشنهاد بی‌پاسخ در اولویت هستند.',
    ),
  ),
  person(
    3,
    4,
    bi('Emma', 'اِما'),
    bi('Receptionist', 'منشی'),
    bi(
      'Welcomes customers, schedules meetings and routes requests.',
      'به مشتریان پاسخ می‌دهد، جلسات را هماهنگ و درخواست‌ها را ارجاع می‌دهد.',
    ),
    list('Scheduling|Call routing|CRM', 'زمان‌بندی|هدایت تماس|مدیریت مشتری'),
    list(
      'Summarize today’s calls|Review meeting requests|Route customer inquiries',
      'خلاصه تماس‌های امروز|بررسی درخواست‌های جلسه|ارجاع پرسش‌های مشتریان',
    ),
    bi(
      'I reviewed 18 calls. Three callers requested a meeting and one asked for a callback from sales.',
      '۱۸ تماس را بررسی کردم. سه نفر درخواست جلسه و یک مشتری درخواست تماس مجدد از فروش داشتند.',
    ),
  ),
  person(
    15,
    4,
    bi('Yuna', 'یونا'),
    bi('Customer Support Specialist', 'کارشناس پشتیبانی'),
    bi(
      'Categorizes tickets and drafts answers from your knowledge base.',
      'درخواست‌ها را دسته‌بندی و براساس دانش سازمان پاسخ آماده می‌کند.',
    ),
    list('Triage|Troubleshooting|Support', 'اولویت‌بندی|عیب‌یابی|پشتیبانی'),
    list(
      'Review support tickets|Draft customer responses|Identify urgent requests',
      'مرور تیکت‌های پشتیبانی|تهیه پاسخ مشتری|تشخیص درخواست‌های فوری',
    ),
    bi(
      'I grouped 12 tickets by topic. Three urgent tickets need human attention.',
      '۱۲ تیکت را دسته‌بندی کردم. سه تیکت فوری به رسیدگی کارشناس نیاز دارد.',
    ),
  ),
  person(
    16,
    4,
    bi('Eva', 'اوا'),
    bi('Complaint Manager', 'مسئول رسیدگی به شکایات'),
    bi(
      'Detects recurring problems and prepares escalation briefs.',
      'مشکلات تکراری را شناسایی و خلاصه شکایت را برای مسئول مربوط آماده می‌کند.',
    ),
    list('Sentiment|Mediation|Escalation', 'تحلیل احساسات|حل اختلاف|ارجاع'),
    list(
      'Group customer complaints|Check resolution times|Summarize escalations',
      'دسته‌بندی شکایات|بررسی زمان رسیدگی|خلاصه ارجاع‌ها',
    ),
    bi(
      'The most frequent issue is delayed delivery. Two cases require follow-up by a supervisor.',
      'تأخیر در ارسال پرتکرارترین موضوع است. دو مورد به پیگیری سرپرست نیاز دارد.',
    ),
  ),
  person(
    18,
    5,
    bi('Sofia', 'سوفیا'),
    bi('Recruitment Specialist', 'کارشناس جذب و استخدام'),
    bi(
      'Organizes applicant files and coordinates interview calendars.',
      'پرونده متقاضیان را مرتب و زمان مصاحبه‌ها را هماهنگ می‌کند.',
    ),
    list('Scheduling|Job descriptions|Intake', 'زمان‌بندی|شرح شغل|پذیرش'),
    list(
      'Organize application files|Draft interview schedules|Check job description clarity',
      'مرتب‌سازی پرونده متقاضیان|پیشنهاد زمان مصاحبه|بررسی شفافیت شرح شغل',
    ),
    bi(
      'The files are organized. I found six available interview slots for the hiring team.',
      'پرونده‌ها مرتب شدند و شش زمان آزاد برای مصاحبه پیشنهاد کردم.',
    ),
  ),
  person(
    19,
    5,
    bi('Lucas', 'لوکاس'),
    bi('HR Assistant', 'دستیار منابع انسانی'),
    bi(
      'Answers policy questions and prepares onboarding checklists.',
      'به پرسش‌های آیین‌نامه‌ای پاسخ می‌دهد و فهرست شروع همکاری را می‌سازد.',
    ),
    list('Policies|Onboarding|Knowledge', 'آیین‌نامه|شروع همکاری|مدیریت دانش'),
    list(
      'Prepare an onboarding checklist|Summarize leave policies|Review HR requests',
      'تهیه فهرست شروع همکاری|خلاصه قوانین مرخصی|بررسی درخواست‌های منابع انسانی',
    ),
    bi(
      'The checklist includes four documents, access requests and an introduction meeting.',
      'فهرست شروع همکاری شامل چهار مدرک، درخواست دسترسی و جلسه معارفه است.',
    ),
  ),
  person(
    17,
    5,
    bi('Henry', 'هنری'),
    bi('Employee Performance Analyst', 'تحلیلگر عملکرد کارکنان'),
    bi(
      'Summarizes performance trends for human review.',
      'روند عملکرد تیم‌ها را برای بررسی مدیران خلاصه می‌کند.',
    ),
    list('KPI tracking|Trends|Reporting', 'پایش شاخص|تحلیل روند|گزارش‌گیری'),
    list(
      'Summarize team metrics|Identify data gaps|Prepare review notes',
      'خلاصه شاخص‌های تیم|شناسایی داده‌های ناقص|تهیه یادداشت ارزیابی',
    ),
    bi(
      'The review pack is ready. Completion improved by five points; two metrics need more data.',
      'گزارش آماده است. تکمیل کارها پنج واحد درصد بهتر شده و دو شاخص داده بیشتری می‌خواهند.',
    ),
  ),
  person(
    20,
    6,
    bi('Nina', 'نینا'),
    bi('Marketing Manager', 'مدیر بازاریابی'),
    bi(
      'Plans campaigns and tracks channel performance.',
      'کمپین‌ها را برنامه‌ریزی و عملکرد کانال‌ها را مقایسه می‌کند.',
    ),
    list('Campaigns|Planning|Analytics', 'کمپین|برنامه‌ریزی|تحلیل'),
    list(
      'Compare marketing channels|Draft a campaign brief|Review campaign spend',
      'مقایسه کانال‌های بازاریابی|تهیه طرح کمپین|بررسی هزینه کمپین‌ها',
    ),
    bi(
      'Email had the highest conversion this week. I drafted a follow-up campaign for review.',
      'ایمیل بالاترین نرخ تبدیل هفته را داشت. پیش‌نویس کمپین دوم آماده بررسی است.',
    ),
  ),
  person(
    22,
    6,
    bi('Raha', 'رها'),
    bi('Social Media Specialist', 'کارشناس شبکه‌های اجتماعی'),
    bi(
      'Builds content calendars and monitors audience conversations.',
      'تقویم محتوا را می‌سازد و بازخورد مخاطبان را بررسی می‌کند.',
    ),
    list('Copywriting|Scheduling|Listening', 'نگارش|زمان‌بندی|رصد شبکه‌ها'),
    list(
      'Draft a content calendar|Summarize comments|Measure engagement',
      'تهیه تقویم محتوا|خلاصه نظرات|سنجش تعامل',
    ),
    bi(
      'I drafted five posts for next week. The most requested topic is product tutorials.',
      'پنج پست برای هفته آینده آماده کردم. بیشترین درخواست مربوط به آموزش محصول بود.',
    ),
  ),
  person(
    21,
    6,
    bi('Ray', 'ری'),
    bi('Market Research Analyst', 'تحلیلگر تحقیقات بازار'),
    bi(
      'Turns surveys and competitor data into concise market insights.',
      'از نظرسنجی‌ها و داده‌های رقبا، گزارش وضعیت بازار می‌سازد.',
    ),
    list('Surveys|Research|Benchmarking', 'نظرسنجی|تحقیق|مقایسه'),
    list(
      'Summarize survey responses|Compare market segments|Review competitor prices',
      'خلاصه نتایج نظرسنجی|مقایسه بخش‌های بازار|بررسی قیمت رقبا',
    ),
    bi(
      'I reviewed 64 responses. Easy setup was the most frequently requested improvement.',
      '۶۴ پاسخ را بررسی کردم. راه‌اندازی آسان مهم‌ترین خواسته کاربران بود.',
    ),
  ),
  person(
    24,
    7,
    bi('Arman', 'آرمان'),
    bi('Voice Receptionist', 'منشی تلفنی'),
    bi(
      'Handles bilingual calls and routes callers to the right extension.',
      'به تماس‌های فارسی و انگلیسی پاسخ می‌دهد و تماس‌گیرنده را به داخلی مناسب وصل می‌کند.',
    ),
    list('Voice|SIP|Appointments', 'مکالمه صوتی|SIP|رزرو وقت'),
    list(
      'Review incoming calls|Prepare appointment requests|Summarize call transfers',
      'بررسی تماس‌های ورودی|تنظیم درخواست‌های نوبت|خلاصه انتقال تماس‌ها',
    ),
    bi(
      'I summarized nine incoming calls. Two callers requested sales and one needs a billing specialist.',
      'نه تماس ورودی را خلاصه کردم. دو نفر با فروش و یک نفر با حسابداری کار داشتند.',
    ),
  ),
  person(
    23,
    7,
    bi('Mina', 'مینا'),
    bi('Call Center Agent', 'اپراتور مرکز تماس'),
    bi(
      'Answers routine questions and records call outcomes.',
      'به پرسش‌های رایج پاسخ می‌دهد و نتیجه تماس‌ها را ثبت می‌کند.',
    ),
    list('Voice|Support|Routing', 'مکالمه|پشتیبانی|هدایت تماس'),
    list(
      'Summarize the call queue|Classify caller questions|Draft follow-up notes',
      'مرور صف تماس‌ها|طبقه‌بندی پرسش‌ها|تهیه یادداشت پیگیری',
    ),
    bi(
      'The top question was delivery status. I prepared three notes for the dispatch team.',
      'بیشترین پرسش درباره وضعیت ارسال بود. سه یادداشت برای تیم ارسال آماده کردم.',
    ),
  ),
  person(
    25,
    7,
    bi('Diana', 'دیانا'),
    bi('Call Quality Analyst', 'تحلیلگر کیفیت تماس'),
    bi(
      'Scores conversations for clarity, empathy and resolution.',
      'تماس‌ها را از نظر شفافیت، همدلی و حل مسئله ارزیابی می‌کند.',
    ),
    list('QA|Coaching|Sentiment', 'کنترل کیفیت|آموزش|تحلیل احساسات'),
    list(
      'Evaluate call quality|Review negative sentiment|Prepare coaching notes',
      'ارزیابی کیفیت تماس|بررسی بازخورد منفی|تهیه نکات آموزشی',
    ),
    bi(
      'Quality averaged 92 out of 100. The main improvement is confirming next steps before hanging up.',
      'میانگین کیفیت ۹۲ از ۱۰۰ بود. پیشنهاد می‌کنم در پایان مکالمه، اقدام بعدی با مشتری مرور شود.',
    ),
  ),
  person(
    26,
    7,
    bi('Kian', 'کیان'),
    bi('Sales Call Analyst', 'تحلیلگر تماس فروش'),
    bi(
      'Finds buying signals and objections in sales conversations.',
      'نشانه‌های خرید و موانع فروش را از مکالمات استخراج می‌کند.',
    ),
    list('Transcription|Intent|Sales', 'پیاده‌سازی متن|تحلیل قصد|فروش'),
    list(
      'Find sales opportunities|List common objections|Suggest next steps',
      'یافتن فرصت‌های فروش|مرور موانع پرتکرار|پیشنهاد اقدام بعدی',
    ),
    bi(
      'Three calls showed purchase intent. Price was the main objection in two of them.',
      'سه تماس نشانه قصد خرید داشتند. قیمت در دو تماس مانع اصلی بود.',
    ),
  ),
];
export const getPerson = (id: number) => employees.find((p) => p.id === id) ?? employees[0];
export const featured = [0, 1, 2, 3].map(getPerson);
export const grants = [
  bi('Read department data', 'مشاهده داده‌های واحد'),
  bi('Create internal drafts', 'ساخت پیش‌نویس داخلی'),
  bi('Read CRM contacts', 'مشاهده مخاطبان CRM'),
  bi('Prepare external replies', 'تهیه پاسخ برای مشتری'),
];
export const schedules = [
  bi('Around the clock', 'شبانه‌روزی'),
  bi('Business hours · 9–17', 'ساعات اداری · ۹ تا ۱۷'),
  bi('On request only', 'فقط با درخواست من'),
];
export const stages = [
  bi('New lead', 'سرنخ جدید'),
  bi('Qualified', 'واجد شرایط'),
  bi('Proposal', 'پیشنهاد قیمت'),
  bi('Won', 'فروش موفق'),
];
export const segments = [
  bi('Enterprise', 'سازمانی'),
  bi('Small business', 'کسب‌وکار کوچک'),
  bi('Retail', 'خرده‌فروشی'),
];
export const roles = [bi('Owner', 'مالک'), bi('Supervisor', 'سرپرست'), bi('Viewer', 'مشاهده‌گر')];
