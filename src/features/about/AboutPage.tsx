import { Card, LinkButton } from '../../components/ui';
import { CORE_LOOP_STEPS, CORE_PRINCIPLES, PAGE_GUIDES } from './aboutContent';

export function AboutPage() {
  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div>
        <h1 id="page-heading" className="text-lg font-semibold leading-tight text-text">
          About LearnFlow
        </h1>
        <p className="text-xs text-text-muted mt-0.5">
          What LearnFlow is and how to use every page in the app.
        </p>
      </div>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-text">What is LearnFlow?</h2>
        <p className="text-sm text-text-muted leading-relaxed">
          LearnFlow is a personal, mobile-first learning tracker built to turn saved courses,
          books, labs, and notes into steady daily progress. Instead of letting links pile up, it
          gives you one quiet loop to follow every day.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {CORE_LOOP_STEPS.map((step) => (
            <div key={step.title} className="rounded-input border border-border bg-bg p-3 space-y-1">
              <p className="text-sm font-medium text-text">{step.title}</p>
              <p className="text-xs text-text-muted leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-text">Core principles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CORE_PRINCIPLES.map((item) => (
            <div key={item.title} className="rounded-input border border-border bg-bg p-3 space-y-1">
              <p className="text-sm font-medium text-text">{item.title}</p>
              <p className="text-xs text-text-muted leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-text">How to use every page</h2>
        <div className="space-y-3">
          {PAGE_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <Card key={guide.id} className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      size={20}
                      strokeWidth={1.75}
                      className="text-accent shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-text">{guide.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {guide.id === 'print' ? (
                      <LinkButton to="/print/monthly" variant="secondary" size="sm">
                        Monthly print
                      </LinkButton>
                    ) : null}
                    {guide.path && guide.actionLabel ? (
                      <LinkButton to={guide.path} variant="secondary" size="sm">
                        {guide.actionLabel}
                      </LinkButton>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm text-text-muted">{guide.summary}</p>
                <ul className="space-y-1.5 text-xs text-text list-disc pl-4 leading-relaxed">
                  {guide.howToUse.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
