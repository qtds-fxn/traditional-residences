import { tabs } from '../data/dashboardData';
import type { TabKey } from '../types';

export default function SectionTitle({ activeTab }: { activeTab: TabKey }) {
  const tab = tabs.find((item) => item.key === activeTab)!;
  return (
    <section className="min-w-0">
      <p className="text-sm text-jade/80">第{tabs.findIndex((item) => item.key === activeTab) + 1}屏</p>
      <h2 className="mt-1 font-display text-3xl font-semibold tracking-normal text-gold sm:text-4xl">
        {tab.label}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-teal-100/70 sm:text-base">{tab.description}</p>
    </section>
  );
}
