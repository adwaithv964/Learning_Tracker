import type { DailyPlan, Habit, HabitLog, Task } from '../../lib/db';
import { computeDailyHabitScore } from '../../lib/logic/stats';

export function DailyPrintLeftCol({
  plan,
  tasks,
  habits,
  habitLogs,
  pomodoroBlocks,
}: {
  plan: DailyPlan | null;
  tasks: readonly Task[];
  habits: readonly Habit[];
  habitLogs: readonly HabitLog[];
  pomodoroBlocks: number;
}) {
  const priorities = [0, 1, 2].map((i) => plan?.priorities[i] ?? '');
  const visibleTasks = tasks.filter((t) => t.status !== 'moved');
  const taskRows = Array.from(
    { length: Math.max(5, visibleTasks.length) },
    (_, i) => visibleTasks[i] ?? null,
  );
  const doneHabitIds = new Set(habitLogs.filter((l) => l.done).map((l) => l.habit_id));
  const habitRows = Array.from({ length: 10 }, (_, i) => habits[i] ?? null);
  const score = computeDailyHabitScore(
    habits.filter((h) => doneHabitIds.has(h.id)).length,
    habits.length,
  );

  return (
    <div className="space-y-4 text-[11px] leading-snug">
      <div className="border-b border-[#0F766E] pb-1 font-semibold text-[#0F766E]">
        PLAN (written last night)
      </div>

      <div className="space-y-1.5">
        <p className="font-semibold">Top 3 priorities</p>
        {priorities.map((text, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 border-b border-gray-300 pb-1 min-h-[20px]"
          >
            <span className="h-3 w-3 border border-black inline-block shrink-0" />
            <span className="truncate">{text}</span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between font-semibold">
          <span>Study blocks (25 min each)</span>
          <span className="text-gray-500 font-normal">Done</span>
        </div>
        {taskRows.map((t, idx) => (
          <div
            key={t?.id ?? idx}
            className="flex items-center justify-between gap-2 border-b border-gray-300 pb-1 min-h-[20px]"
          >
            <span className="text-gray-500 w-10 shrink-0">
              {t?.planned_start ? t.planned_start.slice(0, 5) : '__:__'}
            </span>
            <span className="flex-1 truncate">{t?.title ?? ''}</span>
            <span className="h-3 w-3 border border-black inline-flex items-center justify-center text-[9px] shrink-0">
              {t?.status === 'done' ? '✓' : ''}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <span className="font-semibold">Pomodoro</span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border border-black inline-block ${
                i < pomodoroBlocks ? 'bg-[#0F766E]' : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-1">
        <div className="border-b border-[#0F766E] pb-1 font-semibold text-[#0F766E]">
          HABITS (tick when done)
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {habitRows.map((h, i) => (
            <div
              key={h?.id ?? i}
              className="flex items-center justify-between gap-1 border-b border-gray-300 pb-0.5 min-h-[18px]"
            >
              <span className="truncate">
                <span className="text-gray-500 mr-1">{i + 1}.</span>
                {h?.name ?? ''}
              </span>
              <span className="h-3 w-3 border border-black inline-flex items-center justify-center text-[9px] shrink-0">
                {h && doneHabitIds.has(h.id) ? '✓' : ''}
              </span>
            </div>
          ))}
        </div>
        <p className="pt-1 font-semibold">
          Habit score today: {habits.length > 0 ? `${score} / 10` : '____ / 10'}
        </p>
      </div>
    </div>
  );
}
