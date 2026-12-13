import { bi } from './catalog';
import transcripts from './transcripts.json';

export const calls = [
  {
    id: 0,
    contact: 'c1',
    sample: transcripts[0],
    outgoing: false,
    transferred: false,
    time: '10:42',
    sentiment: 0,
    score: 96,
    subject: bi('Volume pricing inquiry', 'استعلام قیمت خرید عمده'),
    summary: bi(
      'Amir from Atlas requested a quote for 12 licenses. He asked sales to call tomorrow at 10. The receptionist noted the time and set an expectation for confirmation.',
      'امیر از شرکت اطلس برای ۱۲ مجوز، قیمت خواست. درخواست تماس فردا ساعت ۱۰ با واحد فروش مطرح شد و منشی زمان را یادداشت کرد تا تأیید شود.',
    ),
    opportunity: bi('High intent · 12 annual licenses', 'تمایل بالا به خرید · ۱۲ مجوز سالانه'),
    objection: bi('Limited budget; asked about a volume discount.', 'محدودیت بودجه و نیاز به تخفیف تعداد.'),
    quality: bi(
      'Clear next steps. Confirm the preferred email before ending the call.',
      'اقدام بعدی روشن است. بهتر است پیش از پایان تماس، نشانی ایمیل مشتری نیز تأیید شود.',
    ),
    action: bi(
      'Prepare a volume quote and confirm a 10 AM callback',
      'تهیه پیشنهاد خرید عمده و هماهنگی تماس ساعت ۱۰ فردا',
    ),
  },
  {
    id: 1,
    contact: 'c2',
    sample: transcripts[1],
    outgoing: true,
    transferred: false,
    time: '09:28',
    sentiment: 1,
    score: 92,
    subject: bi('Shipment follow-up', 'پیگیری ارسال سفارش'),
    summary: bi(
      'Sam reported a broken tracking link. The expected delivery day is Tuesday. Sam requested a new link on the same phone number.',
      'سام از کار نکردن لینک پیگیری خبر داد. زمان مورد انتظار تحویل، سه‌شنبه است. مشتری خواست لینک جدید به همان شماره ارسال شود.',
    ),
    opportunity: bi('No new sale · retention opportunity', 'بدون فروش جدید · فرصت حفظ مشتری'),
    objection: bi('Delay and a nonfunctional tracking link.', 'تأخیر و اختلال در لینک رهگیری.'),
    quality: bi(
      'Good acknowledgment of the delay. Set a time for the next update.',
      'تأخیر به‌خوبی پذیرفته شد. زمان اطلاع‌رسانی بعدی نیز مشخص شود.',
    ),
    action: bi(
      'Check the shipment and prepare a replacement tracking link',
      'بررسی وضعیت مرسوله و تهیه لینک رهگیری جایگزین',
    ),
  },
  {
    id: 2,
    contact: 'c3',
    sample: transcripts[2],
    outgoing: false,
    transferred: true,
    time: '08:15',
    sentiment: 2,
    score: 88,
    subject: bi('Invoice correction', 'اصلاح مشخصات فاکتور'),
    summary: bi(
      'Reza reported an incorrect company name on his invoice for the second time. The receptionist explained the verification process and offered a transfer to accounting.',
      'رضا برای بار دوم از اشتباه نام شرکت در فاکتور خبر داد. منشی فرایند بررسی را توضیح داد و انتقال به کارشناس حسابداری را پیشنهاد کرد.',
    ),
    opportunity: bi(
      'No buying signal · prioritize issue resolution',
      'بدون نشانه خرید · اولویت با رفع مشکل است',
    ),
    objection: bi(
      'A repeated billing mistake has affected trust.',
      'تکرار اشتباه در صورتحساب بر اعتماد مشتری اثر گذاشته است.',
    ),
    quality: bi(
      'Appropriate escalation. Acknowledge the recurring issue explicitly.',
      'ارجاع مناسب بود. بهتر است به تکراری بودن مشکل هم صریحاً اشاره شود.',
    ),
    action: bi(
      'Ask accounting to verify customer billing details',
      'درخواست بررسی مشخصات صورتحساب توسط حسابداری',
    ),
  },
];
export const sentiments = [bi('Positive', 'مثبت'), bi('Neutral', 'خنثی'), bi('Negative', 'منفی')];
export const callTabs = [
  bi('Overview', 'نمای کلی'),
  bi('Call intelligence', 'تحلیل تماس‌ها'),
  bi('AI receptionist', 'منشی هوشمند'),
  bi('VoIP infrastructure', 'زیرساخت تلفن'),
];
export const voiceLanguages = [
  bi('Bilingual · auto detect', 'دوزبانه · تشخیص خودکار'),
  bi('Persian', 'فارسی'),
  bi('English', 'انگلیسی'),
];
export const scenarios = [
  bi('Ask about volume pricing', 'استعلام قیمت تعداد'),
  bi('Arrange an appointment', 'هماهنگی جلسه'),
  bi('Request a human agent', 'درخواست کارشناس انسانی'),
];
export type Call = (typeof calls)[number];
