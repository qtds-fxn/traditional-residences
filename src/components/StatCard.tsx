import type { StatCardData } from '../types';
import { statToneStyles } from '../styles/dashboardTheme';

export default function StatCard({ card }: { card: StatCardData }) {
  const Icon = card.icon;
  return (
    <article className="stat-card panel-frame h-full min-h-[86px] min-w-0 rounded-md border-jade/25 bg-ink/70 p-2.5 lg:min-h-0 2xl:p-3">
      <div className="flex h-full min-w-0 items-center gap-3">
        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-md border border-current/30 2xl:h-14 2xl:w-14 ${statToneStyles[card.tone]}`}>
          <Icon className="h-7 w-7 2xl:h-9 2xl:w-9" />
        </div>
        <div className="min-w-0">
          <div className="font-display text-4xl font-semibold leading-none tracking-normal text-teal-50 lg:text-[36px] 2xl:text-[44px]">
            {card.value}
          </div>
          <div className="mt-1 truncate text-sm font-medium text-teal-50 2xl:text-base">{card.label}</div>
          <div className="mt-1 truncate text-xs text-teal-100/62">{card.caption}</div>
        </div>
      </div>
    </article>
  );
}
