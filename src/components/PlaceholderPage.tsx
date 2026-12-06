import { BookOpen } from 'lucide-react';
import { Card, EmptyState } from './ui';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <h1 id="page-heading" className="text-lg font-semibold leading-tight text-text">
        {title}
      </h1>
      <Card padding="none">
        <EmptyState icon={BookOpen} message={description} />
      </Card>
    </section>
  );
}
