import type { DailyPlan, Task } from '../../lib/db';

export function DailyPrintRightCol({
  plan,
  tasks,
  firstTaskTomorrow,
  minutesStudied,
}: {
  plan: DailyPlan | null;
  tasks: readonly Task[];
  firstTaskTomorrow: string;
  minutesStudied: number;
}) {
  const doneTitles = tasks
    .filter((t) => t.status === 'done')
    .map((t) => t.title)
    .join(', ');
  const pendingTitles = tasks
    .filter((t) => t.status === 'todo' || t.status === 'moved')
    .map((t) => t.title)
    .join(', ');

  return (
    <div className="space-y-3 text-[11px] leading-snug">
      <div className="border-b border-[#0F766E] pb-1 font-semibold text-[#0F766E]">
        REVIEW (tonight)
      </div>

      <div className="space-y-1">
        <p className="font-semibold">Done today</p>
        <p className="border-b border-gray-300 min-h-[22px] pb-1">{doneTitles}</p>
      </div>

      <div className="space-y-1">
        <p className="font-semibold">Not done -&gt; move to tomorrow</p>
        <p className="border-b border-gray-300 min-h-[22px] pb-1">{pendingTitles}</p>
      </div>

      <div className="space-y-1">
        <p className="font-semibold">What I learned (3 lines)</p>
        <p className="border border-gray-200 rounded p-1.5 min-h-[48px] whitespace-pre-wrap">
          {plan?.learned ?? ''}
        </p>
      </div>

      <div className="space-y-1">
        <p className="font-semibold">In my own words / as if teaching</p>
        <p className="border border-gray-200 rounded p-1.5 min-h-[48px] whitespace-pre-wrap">
          {plan?.own_words ?? ''}
        </p>
      </div>

      <div className="space-y-1">
        <p className="font-semibold">Mistakes, doubts, try next</p>
        <p className="border border-gray-200 rounded p-1.5 min-h-[40px] whitespace-pre-wrap">
          {plan?.doubts ?? ''}
        </p>
      </div>

      <div className="flex items-center gap-2 border-b border-gray-300 pb-1">
        <span className="font-semibold">First task tomorrow:</span>
        <span className="truncate">{firstTaskTomorrow}</span>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <span className="font-semibold">Spaced review of this day:</span>
        {['+1', '+3', '+7', '+21'].map((label) => (
          <span key={label} className="inline-flex items-center gap-1">
            <span>{label}</span>
            <span className="h-3 w-3 border border-black inline-block" />
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <span>
          <span className="font-semibold mr-1">Focus</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`inline-flex items-center justify-center w-4 h-4 rounded-full mx-0.5 ${
                plan?.focus === n ? 'border border-black font-semibold' : ''
              }`}
            >
              {n}
            </span>
          ))}
        </span>
        <span>
          <span className="font-semibold">Minutes studied:</span> {minutesStudied}
        </span>
      </div>
    </div>
  );
}
