import { FaGoogle, FaMicrosoft, FaSalesforce, FaShopify, FaSlack } from 'react-icons/fa6';
import { SiAsterisk, SiGmail, SiOdoo, SiPostgresql, SiQuickbooks, SiZoho } from 'react-icons/si';
import { Braces, Cable, Network, Webhook } from 'lucide-react';
import { type IconType } from 'react-icons';
import { getService } from '@/lib/services';
const logos: Record<string, IconType> = {
  crm: FaSalesforce,
  slack: FaSlack,
  sheets: FaGoogle,
  office: FaMicrosoft,
  accounting: SiQuickbooks,
  erp: SiOdoo,
  inventory: SiZoho,
  mail: SiGmail,
  store: FaShopify,
  database: SiPostgresql,
  asterisk: SiAsterisk,
};
export function Logo({ id, size = 26 }: { id: string; size?: number }) {
  const Icon =
    logos[id] ?? (id === 'api' ? Braces : id === 'webhook' ? Webhook : id === 'pbx' ? Network : Cable);
  return <Icon size={size} aria-hidden="true" />;
}
export function ServiceLogo({ id }: { id: string }) {
  const svc = getService(id);
  return (
    <span className="service-logo" style={{ color: svc.color }}>
      <Logo id={id} size={id === 'erp' || id === 'inventory' ? 36 : 23} />
    </span>
  );
}
