import { useState, type FormEvent } from 'react';
import { Grid3X3 } from 'lucide-react';
import { Button, EmptyState, Input } from '../../components/ui';

export interface HabitEmptySetupProps {
  hasArchivedOnly: boolean;
  saving: boolean;
  onAddHabit: (name: string) => Promise<void>;
  onLoadCommonHabits: () => Promise<void>;
}

export function HabitEmptySetup({
  hasArchivedOnly,
  saving,
  onAddHabit,
  onLoadCommonHabits,
}: HabitEmptySetupProps) {
  const [name, setName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await onAddHabit(trimmed);
    setName('');
  };

  return (
    <div className="space-y-4 py-2">
      <EmptyState
        icon={Grid3X3}
        message={
          hasArchivedOnly
            ? 'All habits are archived. Add a new habit below or restore one in Settings.'
            : 'No habits yet. Add your own habit or load 8 common starter habits.'
        }
        actionLabel={hasArchivedOnly ? undefined : saving ? 'Loading...' : 'Load common habits'}
        onAction={hasArchivedOnly || saving ? undefined : () => void onLoadCommonHabits()}
      />

      <form onSubmit={handleSubmit} className="flex items-end gap-2 max-w-md mx-auto">
        <div className="flex-1">
          <Input
            label="Add your own habit"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Study 25 min"
          />
        </div>
        <Button type="submit" variant="secondary" disabled={saving || !name.trim()}>
          Add habit
        </Button>
      </form>
    </div>
  );
}
