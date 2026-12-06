import { useEffect, useState, type FormEvent } from 'react';
import { Button, Card, Input } from '../../components/ui';
import { normalizePriorities } from '../../lib/logic/carryover';

export interface PrioritiesCardProps {
  initialPriorities: readonly string[];
  saving: boolean;
  onSave: (priorities: string[]) => Promise<void>;
}

export function PrioritiesCard({ initialPriorities, saving, onSave }: PrioritiesCardProps) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [p3, setP3] = useState('');

  useEffect(() => {
    setP1(initialPriorities[0] ?? '');
    setP2(initialPriorities[1] ?? '');
    setP3(initialPriorities[2] ?? '');
  }, [initialPriorities]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSave(normalizePriorities([p1, p2, p3]));
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-text">Top 3 priorities</h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-2.5">
        <Input
          label="Priority 1"
          value={p1}
          onChange={(e) => setP1(e.target.value)}
          placeholder="Most important study goal"
        />
        <Input
          label="Priority 2"
          value={p2}
          onChange={(e) => setP2(e.target.value)}
          placeholder="Second focus"
        />
        <Input
          label="Priority 3"
          value={p3}
          onChange={(e) => setP3(e.target.value)}
          placeholder="Optional third focus"
        />
        <div className="flex justify-end pt-1">
          <Button type="submit" variant="secondary" size="sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save priorities'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
