import { ArrowRight } from 'lucide-react';
import { Card, Chip } from '../../components/ui';
import { DAILY_LOOP_STEPS } from './content';

export function AboutLoopSection() {
  return (
    <section aria-labelledby="daily-loop-heading" className="space-y-3">
      <h2 id="daily-loop-heading" className="text-lg font-semibold text-text">
        The daily loop
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {DAILY_LOOP_STEPS.map((item, index) => {
          const Icon = item.icon;
          return (
            <Card key={item.step} padding="sm" className="flex flex-col justify-between gap-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Chip tone="accent">Step {item.step}</Chip>
                  <Icon size={20} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-text">{item.title}</p>
                <p className="text-sm text-text-muted leading-relaxed">{item.detail}</p>
              </div>
              {index < DAILY_LOOP_STEPS.length - 1 ? (
                <div className="hidden lg:flex justify-end text-text-muted" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={1.75} />
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
