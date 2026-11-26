import { Link } from 'react-router-dom';
import { useT } from '@/lib/i18n';
import { PageShell } from '@/components/layout/page-shell';

export default function NotFoundPage() {
  const t = useT();
  return (
    <PageShell title={t('notFoundTitle')} lead={t('notFoundBody')}>
      <p className="text-center">
        <Link to="/" className="btn-lotus">
          {t('goHome')}
        </Link>
      </p>
    </PageShell>
  );
}
