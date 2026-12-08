import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Accordion, Card, Chip, LinkButton } from '../../components/ui';
import { formatBuildLabel, getBuildInfo } from '../../lib/buildInfo';
import { AboutLoopSection } from './AboutLoopSection';
import {
  ABOUT_HEADER,
  ABOUT_NAV_CHIPS,
  COMING_LATER_ITEMS,
  FAQ_ITEMS,
  HOW_IT_WORKS_ITEMS,
  INSTALL_GUIDE,
  PAGE_GUIDES,
  QUICK_START_STEPS,
  SECTION_ICONS,
} from './content';
import { PageGuideCard } from './PageGuideCard';

export interface AboutPageProps {
  showPageLinks?: boolean;
}

export function AboutPage({ showPageLinks = true }: AboutPageProps) {
  const { hash } = useLocation();
  const buildInfo = getBuildInfo();
  const initialHashId = hash ? hash.replace(/^#/, '') : '';

  const [activeChip, setActiveChip] = useState<string>(initialHashId || 'quick-start');
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    const next = new Set<string>(['quick-start']);
    if (initialHashId) next.add(initialHashId);
    return next;
  });

  useEffect(() => {
    const targetId = hash.replace(/^#/, '');
    if (!targetId) return;
    setActiveChip(targetId);
    setOpenIds((prev) => {
      if (prev.has(targetId)) return prev;
      const next = new Set(prev);
      next.add(targetId);
      return next;
    });
    if (import.meta.env.MODE !== 'test') {
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, [hash]);

  const toggleSection = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openAndSelect = (id: string) => {
    setActiveChip(id);
    setOpenIds((prev) => new Set(prev).add(id));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 id="page-heading" className="text-xl font-semibold leading-tight text-text">
          {ABOUT_HEADER.title}
        </h1>
        <div className="space-y-1 text-base text-text-muted leading-relaxed">
          {ABOUT_HEADER.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </header>

      <nav
        aria-label="Guide sections"
        className="hidden lg:flex lg:sticky lg:top-3 z-10 flex-wrap gap-2 rounded-card border border-border bg-surface p-2"
      >
        {ABOUT_NAV_CHIPS.map((chip) => {
          const active = activeChip === chip.id;
          return (
            <a
              key={chip.id}
              href={`#${chip.id}`}
              onClick={() => openAndSelect(chip.id)}
              className={`min-h-[44px] px-3 inline-flex items-center rounded-pill border text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                active
                  ? 'bg-accent text-accent-fg border-accent'
                  : 'bg-bg text-text-muted border-border hover:text-text'
              }`}
            >
              {chip.label}
            </a>
          );
        })}
      </nav>

      <AboutLoopSection />

      <Accordion
        id="quick-start"
        title="Quick start (5 steps)"
        icon={SECTION_ICONS.quickStart}
        open={openIds.has('quick-start')}
        onToggle={() => toggleSection('quick-start')}
      >
        <ol className="space-y-3">
          {QUICK_START_STEPS.map((item) => (
            <li key={item.step} className="rounded-input border border-border bg-bg p-3 space-y-1">
              <p className="text-base font-semibold text-text">
                {item.step}. {item.title}
              </p>
              <p className="text-base text-text-muted leading-relaxed">{item.detail}</p>
            </li>
          ))}
        </ol>
      </Accordion>

      <div className="space-y-4">
        {PAGE_GUIDES.map((guide) => (
          <Accordion
            key={guide.id}
            id={guide.id}
            title={guide.title}
            icon={guide.icon}
            open={openIds.has(guide.id)}
            onToggle={() => toggleSection(guide.id)}
          >
            <PageGuideCard guide={guide} showPageLinks={showPageLinks} />
          </Accordion>
        ))}
      </div>

      <Accordion
        id="how-it-works"
        title="How it works"
        icon={SECTION_ICONS.howItWorks}
        open={openIds.has('how-it-works')}
        onToggle={() => toggleSection('how-it-works')}
      >
        <div className="space-y-3">
          {HOW_IT_WORKS_ITEMS.map((item) => (
            <div key={item.title} className="rounded-input border border-border bg-bg p-3 space-y-1">
              <h3 className="text-base font-semibold text-text">{item.title}</h3>
              <p className="text-base text-text-muted leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </Accordion>

      <Accordion
        id="install"
        title="Install on your phone"
        icon={SECTION_ICONS.install}
        open={openIds.has('install')}
        onToggle={() => toggleSection('install')}
      >
        <p className="text-base text-text leading-relaxed">{INSTALL_GUIDE.intro}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {INSTALL_GUIDE.platforms.map((item) => (
            <div key={item.platform} className="rounded-input border border-border bg-bg p-3 space-y-2">
              <h3 className="text-base font-semibold text-text">{item.platform}</h3>
              <ol className="list-decimal pl-5 space-y-1 text-base text-text-muted leading-relaxed">
                {item.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="text-base text-text-muted leading-relaxed">{INSTALL_GUIDE.syncNote}</p>
      </Accordion>

      <Accordion
        id="faq"
        title="Frequently asked questions"
        icon={SECTION_ICONS.faq}
        open={openIds.has('faq')}
        onToggle={() => toggleSection('faq')}
      >
        <div className="space-y-3">
          {FAQ_ITEMS.map((faq) => (
            <div key={faq.question} className="rounded-input border border-border bg-bg p-3 space-y-1">
              <h3 className="text-base font-semibold text-text">{faq.question}</h3>
              <p className="text-base text-text-muted leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </Accordion>

      <footer className="space-y-3 pt-2">
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-text">Coming later</h2>
            <Chip>Version {buildInfo.version}</Chip>
          </div>
          <ul className="space-y-2 text-base text-text-muted leading-relaxed">
            {COMING_LATER_ITEMS.map((item) => (
              <li key={item.title}>
                <span className="font-medium text-text">{item.title}:</span> {item.detail}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <span className="text-sm text-text-muted">{formatBuildLabel(buildInfo)}</span>
            {showPageLinks ? (
              <LinkButton to="/settings" variant="secondary" size="sm">
                Open Settings
              </LinkButton>
            ) : (
              <LinkButton to="/login" variant="primary" size="sm">
                Sign in
              </LinkButton>
            )}
          </div>
        </Card>
      </footer>
    </div>
  );
}
