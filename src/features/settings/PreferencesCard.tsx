import { useEffect, useState, type FormEvent } from 'react';
import { Button, Card, Input, Select } from '../../components/ui';
import type { UserSettings } from '../../lib/db';
import type { ThemePreference } from '../../lib/theme';

const TIMEZONE_OPTIONS = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export interface PreferencesCardProps {
  settings: UserSettings;
  saving: boolean;
  onSave: (input: {
    theme: ThemePreference;
    timezone: string;
    max_active: number;
    daily_card_limit: number;
  }) => Promise<void>;
}

export function PreferencesCard({ settings, saving, onSave }: PreferencesCardProps) {
  const [theme, setTheme] = useState<ThemePreference>(settings.theme);
  const [timezone, setTimezone] = useState(settings.timezone);
  const [maxActive, setMaxActive] = useState(String(settings.max_active));
  const [cardLimit, setCardLimit] = useState(String(settings.daily_card_limit));

  useEffect(() => {
    setTheme(settings.theme);
    setTimezone(settings.timezone);
    setMaxActive(String(settings.max_active));
    setCardLimit(String(settings.daily_card_limit));
  }, [settings]);

  const zones = TIMEZONE_OPTIONS.includes(timezone)
    ? TIMEZONE_OPTIONS
    : [timezone, ...TIMEZONE_OPTIONS];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const maxVal = Math.max(1, Math.min(10, Number(maxActive) || 2));
    const cardVal = Math.max(1, Math.min(200, Number(cardLimit) || 20));
    await onSave({ theme, timezone, max_active: maxVal, daily_card_limit: cardVal });
  };

  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Preferences</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemePreference)}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'system', label: 'System' },
            ]}
          />
          <Select
            label="Timezone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            options={zones.map((z) => ({ value: z, label: z }))}
          />
          <Input
            label="Max active resources"
            type="number"
            min={1}
            max={10}
            value={maxActive}
            onChange={(e) => setMaxActive(e.target.value)}
          />
          <Input
            label="Daily review card limit"
            type="number"
            min={1}
            max={200}
            value={cardLimit}
            onChange={(e) => setCardLimit(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="secondary" size="sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save preferences'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
