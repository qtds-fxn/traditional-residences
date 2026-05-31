import { Menu } from 'lucide-react';
import { headerFacts, tabs } from '../data/dashboardData';
import type { TabKey } from '../types';

type HeaderProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
};

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="bigscreen-header w-full border-b border-gold/25 bg-ink/88 backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-[1840px] min-w-0 grid-cols-1 gap-3 px-4 py-2 sm:px-6 lg:min-h-[88px] lg:grid-cols-[minmax(300px,0.9fr)_minmax(560px,1.55fr)_minmax(380px,1fr)] lg:items-center lg:gap-4 lg:px-5 2xl:px-6">
        <div className="min-w-0 text-left">
          <div className="flex min-w-0 items-center gap-3">
            <Menu className="h-6 w-6 shrink-0 text-jade lg:hidden" />
            <h1 className="truncate font-display text-4xl font-bold leading-none tracking-normal text-gold sm:text-5xl lg:text-[52px] 2xl:text-[60px]">
              栖境成章
            </h1>
          </div>
          <p className="mt-1.5 truncate text-xs font-semibold tracking-[0.3em] text-gold/90 sm:text-sm lg:text-[13px] 2xl:text-[15px]">
            中国传统民居地域营造拾珍录
          </p>
        </div>

        <nav className="nav-ridge grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="主导航">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`nav-ridge-item relative flex min-w-0 items-center justify-center gap-2 overflow-hidden rounded-sm border px-3 py-1.5 text-sm transition sm:text-base ${
                  selected
                    ? 'border-jade/75 bg-[linear-gradient(180deg,rgba(246,200,115,0.18),rgba(35,214,199,0.15))] text-gold shadow-[0_0_26px_rgba(35,214,199,0.2)]'
                    : 'border-gold/25 bg-white/[0.025] text-teal-50/70 hover:border-jade/55 hover:text-teal-50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate font-display text-base tracking-normal lg:text-lg 2xl:text-xl">{tab.label}</span>
                {selected ? <span className="absolute bottom-0 left-1/2 h-0.5 w-1/2 -translate-x-1/2 bg-gold shadow-[0_0_16px_rgba(246,200,115,0.75)]" /> : null}
              </button>
            );
          })}
        </nav>

        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-[0.7fr_0.8fr_1.25fr]">
          {headerFacts.map((fact) => {
            const Icon = fact.icon;
            return (
              <div key={fact.label} className="flex min-w-0 items-center gap-3 border-gold/25 py-1 sm:border-l sm:pl-4">
                <Icon className="h-6 w-6 shrink-0 text-jade" />
                <div className="min-w-0">
                  <div className="truncate text-xs text-teal-100/65">{fact.label}</div>
                  <div className="truncate font-display text-lg font-semibold leading-tight tracking-normal text-gold lg:text-lg 2xl:text-[22px]">
                    {fact.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
