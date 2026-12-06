import { ShowcasePanel } from './ShowcasePanel';

export function UiShowcasePage() {
  return (
    <section aria-labelledby="ui-showcase-heading" className="space-y-4">
      <div>
        <h1 id="ui-showcase-heading" className="text-lg font-semibold text-text">
          UI Kit Showcase
        </h1>
        <p className="text-sm text-text-muted">
          Dev-only verification of all UI primitives in light and dark themes.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ShowcasePanel mode="light" />
        <ShowcasePanel mode="dark" />
      </div>
    </section>
  );
}
