import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, IconButton, Input, Sheet, Toast } from '../../components/ui';
import { extractCardDraftsFromDiary, type CardDraft } from '../../lib/logic/spaced';
import type { DiaryDraft } from './DiaryFieldsCard';

interface EditableCardRow extends CardDraft {
  key: number;
}

export interface MakeCardsSheetProps {
  open: boolean;
  diary: DiaryDraft;
  saving: boolean;
  onClose: () => void;
  onSaveCards: (cards: CardDraft[]) => Promise<void>;
}

export function MakeCardsSheet({ open, diary, saving, onClose, onSaveCards }: MakeCardsSheetProps) {
  const [rows, setRows] = useState<EditableCardRow[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const extracted = extractCardDraftsFromDiary(diary.learned, diary.own_words, diary.doubts);
    setRows(extracted.map((d, i) => ({ ...d, key: i + 1 })));
    setErrorMsg(null);
  }, [open, diary.learned, diary.own_words, diary.doubts]);

  const updateRow = (key: number, field: 'front' | 'back', value: string) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const valid = rows
      .map((r) => ({ front: r.front.trim(), back: r.back.trim() }))
      .filter((r) => r.front.length > 0 && r.back.length > 0);

    if (valid.length === 0) {
      setErrorMsg('Fill in both front and back for at least one card.');
      return;
    }
    await onSaveCards(valid);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Make review cards">
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
        <p className="text-xs text-text-muted">Cards created here are scheduled for tomorrow.</p>

        <div className="space-y-3">
          {rows.map((row, idx) => (
            <div key={row.key} className="rounded-input border border-border p-3 space-y-2 bg-bg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-muted">Card {idx + 1}</span>
                {rows.length > 1 ? (
                  <IconButton
                    label={`Remove card ${idx + 1}`}
                    onClick={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
                  >
                    <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                  </IconButton>
                ) : null}
              </div>
              <Input
                label={`Front ${idx + 1}`}
                value={row.front}
                onChange={(e) => updateRow(row.key, 'front', e.target.value)}
                placeholder="Question or prompt"
              />
              <Input
                label={`Back ${idx + 1}`}
                value={row.back}
                onChange={(e) => updateRow(row.key, 'back', e.target.value)}
                placeholder="Answer in your own words"
              />
            </div>
          ))}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setRows((prev) => [...prev, { key: Date.now() + prev.length, front: '', back: '' }])
          }
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Add another card</span>
        </Button>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save cards'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
