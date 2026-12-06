import { Card, Select, Textarea } from '../../components/ui';

export interface DiaryDraft {
  energy: string;
  focus: string;
  learned: string;
  own_words: string;
  doubts: string;
}

export interface DiaryFieldsCardProps {
  draft: DiaryDraft;
  onChange: (next: DiaryDraft) => void;
}

const RATING_OPTIONS = [
  { value: '', label: 'Select (1-5)' },
  { value: '1', label: '1 — Very low' },
  { value: '2', label: '2 — Low' },
  { value: '3', label: '3 — Steady' },
  { value: '4', label: '4 — Good' },
  { value: '5', label: '5 — Peak' },
];

export function DiaryFieldsCard({ draft, onChange }: DiaryFieldsCardProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-base font-semibold text-text">Learning diary</h2>
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Energy"
          value={draft.energy}
          onChange={(e) => onChange({ ...draft, energy: e.target.value })}
          options={RATING_OPTIONS}
        />
        <Select
          label="Focus"
          value={draft.focus}
          onChange={(e) => onChange({ ...draft, focus: e.target.value })}
          options={RATING_OPTIONS}
        />
      </div>
      <Textarea
        label="What I learned"
        value={draft.learned}
        onChange={(e) => onChange({ ...draft, learned: e.target.value })}
        placeholder="Key commands, concepts, or bugs solved today..."
        rows={3}
      />
      <Textarea
        label="In my own words"
        value={draft.own_words}
        onChange={(e) => onChange({ ...draft, own_words: e.target.value })}
        placeholder="Explain the core idea simply..."
        rows={3}
      />
      <Textarea
        label="Doubts or questions"
        value={draft.doubts}
        onChange={(e) => onChange({ ...draft, doubts: e.target.value })}
        placeholder="Anything unclear to revisit tomorrow..."
        rows={2}
      />
    </Card>
  );
}
