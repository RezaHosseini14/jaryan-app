import { AuditLogsPage } from '@/features/audit-logs/components/audit-logs-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IAuditLogsRoutePageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IAuditLogsRoutePageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'auditLogs.title'),
  };
}

export default function AuditLogsRoutePage() {
  return <AuditLogsPage />;
}
