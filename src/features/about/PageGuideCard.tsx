import { LinkButton } from '../../components/ui';
import type { PageGuide } from './content';

export interface PageGuideCardProps {
  guide: PageGuide;
  showPageLinks: boolean;
}

export function PageGuideCard({ guide, showPageLinks }: PageGuideCardProps) {
  const showActions = showPageLinks && guide.id !== 'login';

  return (
    <div className="space-y-4 text-base text-text leading-relaxed">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
          What it is for
        </h3>
        <p>{guide.purpose}</p>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
          How to use it
        </h3>
        <ol className="list-decimal pl-5 space-y-1.5">
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-input border border-border bg-bg p-3 space-y-1.5">
          <h3 className="text-sm font-semibold text-text">Tips</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
            {guide.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-input border border-border bg-bg p-3 space-y-1.5">
          <h3 className="text-sm font-semibold text-text">Common mistakes</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-text-muted">
            {guide.commonMistakes.map((mistake) => (
              <li key={mistake}>{mistake}</li>
            ))}
          </ul>
        </div>
      </div>

      {showActions ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <LinkButton to={guide.path} variant="secondary" size="sm">
            {guide.actionLabel}
          </LinkButton>
          {guide.secondaryPath && guide.secondaryLabel ? (
            <LinkButton to={guide.secondaryPath} variant="secondary" size="sm">
              {guide.secondaryLabel}
            </LinkButton>
          ) : null}
          {guide.extraLinks?.map((extra) => (
            <LinkButton key={extra.path} to={extra.path} variant="ghost" size="sm">
              {extra.label}
            </LinkButton>
          ))}
        </div>
      ) : null}
    </div>
  );
}
