import { Minus, Plus } from 'lucide-react';
import { ChoiceChip, IconButton } from '../../components/ui';
import {
  MAX_POMODORO_MINUTES,
  MIN_POMODORO_MINUTES,
  POMODORO_PRESETS,
  POMODORO_STEP_MINUTES,
} from '../../lib/logic/pomodoro';

export interface PomodoroDurationControlsProps {
  focusMinutes: number;
  disabled: boolean;
  onSelect: (minutes: number) => void;
}

export function PomodoroDurationControls({
  focusMinutes,
  disabled,
  onSelect,
}: PomodoroDurationControlsProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-text-muted">Focus length</span>
        <div className="flex items-center gap-1">
          <IconButton
            label="Decrease focus minutes"
            disabled={disabled || focusMinutes <= MIN_POMODORO_MINUTES}
            onClick={() => onSelect(focusMinutes - POMODORO_STEP_MINUTES)}
          >
            <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <span className="min-w-[52px] text-center text-xs font-medium tabular-nums text-text">
            {focusMinutes} min
          </span>
          <IconButton
            label="Increase focus minutes"
            disabled={disabled || focusMinutes >= MAX_POMODORO_MINUTES}
            onClick={() => onSelect(focusMinutes + POMODORO_STEP_MINUTES)}
          >
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Preset focus lengths">
        {POMODORO_PRESETS.map((preset) => (
          <ChoiceChip
            key={preset}
            selected={focusMinutes === preset}
            disabled={disabled}
            onClick={() => onSelect(preset)}
          >
            {preset}m
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}
