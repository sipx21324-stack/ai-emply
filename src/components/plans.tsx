'use client';
import { useState } from 'react';
import { Building2, Check, Layers3, Rocket } from 'lucide-react';
import { bi, list } from '@/lib/catalog';
import { usePlatform } from './platform';
import { Arrow, Button, Pill, Tabs } from './ui';

export const plans = [
  {
    name: bi('Starter', 'پایه'),
    icon: Rocket,
    tag: bi('For small businesses', 'برای کسب‌وکارهای کوچک'),
    price: 39,
    features: list(
      '1 AI employee|1,000 tasks per month|Standard reporting|Human approvals',
      '۱ کارمند هوشمند|۱٬۰۰۰ کار در ماه|گزارش‌های استاندارد|تأیید انسانی',
    ),
  },
  {
    name: bi('Professional', 'حرفه‌ای'),
    icon: Layers3,
    tag: bi('For growing teams', 'برای تیم‌های در حال رشد'),
    price: 149,
    features: list(
      'Up to 5 AI employees|10,000 tasks per month|CRM & voice intelligence|Advanced analytics',
      'تا ۵ کارمند هوشمند|۱۰٬۰۰۰ کار در ماه|مدیریت مشتری و هوش صوتی|تحلیل پیشرفته عملکرد',
    ),
  },
  {
    name: bi('Enterprise', 'سازمانی'),
    icon: Building2,
    tag: bi('For multiple departments', 'برای سازمان‌های چندواحدی'),
    price: 449,
    features: list(
      'Up to 20 AI employees|50,000 tasks per month|Advanced role permissions|Custom integration design',
      'تا ۲۰ کارمند هوشمند|۵۰٬۰۰۰ کار در ماه|سطوح دسترسی پیشرفته|طراحی اتصال‌های اختصاصی',
    ),
  },
];
export function Pricing() {
  const { t, l, n, open } = usePlatform();
  const [annual, setAnnual] = useState(0);
  return (
    <div className="pricing-block">
      <Tabs
        style="segment"
        items={[bi('Monthly', 'ماهانه'), bi('Yearly · 20% off', 'سالانه · ۲۰٪ تخفیف')]}
        value={annual}
        set={setAnnual}
      />
      <div className="grid-3">
        {plans.map((plan, i) => {
          const Icon = plan.icon;
          return (
            <article key={i} className={'panel price-card ' + (i === 1 ? 'popular' : '')}>
              <div className="spread">
                <h3 className="row">
                  <Icon size={22} />
                  {l(plan.name)}
                </h3>
                {i === 1 && <Pill tone="signature">{t('Most popular', 'محبوب‌ترین')}</Pill>}
              </div>
              <p>{l(plan.tag)}</p>
              <div className="row price">
                <strong dir="ltr">${n(plan.price * (annual ? 0.8 : 1), 1)}</strong>
                <span>{t('/ month', 'در ماه')}</span>
              </div>
              <small>
                {annual ? t('Billed annually', 'پرداخت سالانه') : t('Billed monthly', 'پرداخت ماهانه')}
              </small>
              <div className="stack">
                {plan.features.map((f) => (
                  <span key={f.en} className="row">
                    <Check size={16} />
                    {l(f)}
                  </span>
                ))}
              </div>
              <Button
                className="full"
                variant={i === 1 ? 'primary' : 'outline'}
                onClick={() => open({ kind: 'plans', plan: i })}
              >
                {t('Try this plan', 'آزمایش این طرح')}
                <Arrow size={17} />
              </Button>
            </article>
          );
        })}
      </div>
      <div className="center">
        <span className="muted">
          {t('Need more employees or a tailored rollout?', 'به تیم بزرگ‌تر یا امکانات اختصاصی نیاز دارید؟')}
        </span>{' '}
        <button className="text-link" onClick={() => open({ kind: 'plans', plan: 3 })}>
          {t('Custom enterprise', 'طرح سازمانی اختصاصی')}
        </button>
      </div>
      <small>
        {t(
          'Illustrative USD pricing. This demo does not collect payments.',
          'قیمت‌ها نمونه و به دلار آمریکا هستند. در نسخه نمایشی هیچ پرداختی انجام نمی‌شود.',
        )}
      </small>
    </div>
  );
}
