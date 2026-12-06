interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <h1 id="page-heading" className="text-[20px] font-semibold leading-tight">
        {title}
      </h1>
      <div className="bg-surface border border-border rounded-[12px] p-4">
        <p className="text-[14px] text-text-muted">{description}</p>
      </div>
    </section>
  );
}
