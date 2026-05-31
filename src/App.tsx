import { useEffect, useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import type { ReactNode } from 'react';
import { Activity, BookOpen, ChevronRight, Database, ExternalLink, Filter, ImageOff, Layers3, MapPinned, Radar, Route, Search, ShieldCheck, Sparkles, Timer, TrendingUp } from 'lucide-react';
import ChinaMapChart from './components/ChinaMapChart';
import ChartCard from './components/ChartCard';
import Header from './components/Header';
import PanelFrame from './components/PanelFrame';
import ResponsiveChart from './components/ResponsiveChart';
import StatCard from './components/StatCard';
import {
  batchOption,
  dimensionStackOption,
  environmentPieOption,
  environmentRows,
  caseRows,
  environmentSankeyOption,
  featuredCases,
  lineageOption,
  materialOption,
  provinceTopOption,
  provinceStats,
  regionalRows,
  regionShareRows,
  regionOption,
  regionTotals,
  statCards,
  tabs,
  totalSamples,
  topProvinces,
  typeRadarOption,
} from './data/dashboardData';
import { chartTheme, panelStyles } from './styles/dashboardTheme';
import type { TabKey } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [showLogin, setShowLogin] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.location.pathname === '/' || window.location.pathname === '/login';
  });
  const page = useMemo(() => {
    switch (activeTab) {
      case 'region':
        return <RegionPageV2 />;
      case 'environment':
        return <EnvironmentPageV2 />;
      case 'lineage':
        return <LineagePageV2 />;
      case 'search':
        return <SearchPageV2 />;
      default:
        return <OverviewPage />;
    }
  }, [activeTab]);

  useEffect(() => {
    const onPopState = () => setShowLogin(window.location.pathname === '/' || window.location.pathname === '/login');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const enterDashboard = (tab: TabKey = 'overview') => {
    setActiveTab(tab);
    setShowLogin(false);
    if (typeof window !== 'undefined' && (window.location.pathname === '/' || window.location.pathname === '/login')) {
      window.history.pushState(null, '', '/dashboard');
    }
  };

  if (showLogin) {
    return <LoginPage onEnter={enterDashboard} />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-ink text-teal-50">
      <div className="pointer-events-none fixed inset-0 -z-0 bg-[radial-gradient(circle_at_top_left,rgba(35,214,199,0.16),transparent_30%),linear-gradient(180deg,rgba(3,23,25,0.92),#031719_72%)]" />
      <div className="pointer-events-none fixed inset-0 -z-0 opacity-20 [background-image:linear-gradient(rgba(246,200,115,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(246,200,115,0.08)_1px,transparent_1px)] [background-size:44px_44px]" />
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main
        className={`relative z-10 w-full mx-auto px-4 sm:px-6 ${
          activeTab === 'overview' ? 'max-w-[1840px] lg:px-5 2xl:px-6' : 'max-w-[1840px] lg:px-5 2xl:px-6'
        }`}
      >
        <div
          className={`flex min-w-0 flex-col ${
            activeTab === 'overview'
              ? 'py-2 lg:h-[calc(100dvh-96px)] lg:min-h-[650px] lg:py-3'
              : activeTab === 'region'
                ? 'py-3 lg:min-h-[calc(100dvh-96px)] lg:py-4'
                : 'gap-5 py-4 sm:gap-6 sm:py-5 lg:min-h-[calc(100dvh-96px)] lg:py-5'
          }`}
        >
          {page}
        </div>
      </main>
    </div>
  );
}

function LoginPage({ onEnter }: { onEnter: (tab?: TabKey) => void }) {
  const features = [
    { title: '全国总览', desc: '宏观把握全国民居地域分布格局', icon: <MapPinned className="h-12 w-12 text-jade" />, tab: 'overview' as TabKey },
    { title: '地域分析', desc: '多维度剖析地域特征与营造智慧', icon: <Layers3 className="h-12 w-12 text-jade" />, tab: 'region' as TabKey },
    { title: '案例检索', desc: '检索与细读案例洞察营造细节', icon: <Search className="h-12 w-12 text-jade" />, tab: 'search' as TabKey },
  ];
  const galleryItems = useMemo(() => {
    const missing = cleanValue(undefined);
    const photoRows = (caseRows as Array<Record<string, unknown>>)
      .map((row) => {
        const src = cleanValue(row.image_url);
        const title = cleanValue(row.village_name);
        const place = [row.province, row.city, row.county].map(cleanValue).filter((item) => item !== missing).join(' · ');
        return {
          src,
          title: title === missing ? '传统民居样本' : title,
          place: place || '传统民居影像',
          type: cleanValue(row.residence_type) === missing ? '传统民居' : cleanValue(row.residence_type),
        };
      })
      .filter((item) => item.src !== missing && /^(https?:\/\/|\/|data:image\/)/.test(item.src))
      .slice(0, 8);

    const fallbackRows = [
      { src: '/images/login-gallery/1.svg', title: '西递村', place: '安徽省 · 黄山市 · 黟县', type: '徽派民居' },
      { src: '/images/login-gallery/2.svg', title: '宏村', place: '安徽省 · 黄山市 · 黟县', type: '徽派民居' },
      { src: '/images/login-gallery/3.svg', title: '培田村', place: '福建省 · 龙岩市 · 连城县', type: '客家民居' },
      { src: '/images/login-gallery/4.svg', title: '土楼聚落', place: '福建省 · 漳州市 · 南靖县', type: '闽粤围合' },
      { src: '/images/login-gallery/5.svg', title: '和顺古镇', place: '云南省 · 保山市 · 腾冲市', type: '滇西民居' },
      { src: '/images/login-gallery/6.svg', title: '束河古镇', place: '云南省 · 丽江市 · 古城区', type: '纳西民居' },
      { src: '/images/login-gallery/7.svg', title: '窑洞村落', place: '陕西省 · 黄土高原', type: '黄土窑居' },
      { src: '/images/login-gallery/8.svg', title: '石寨村', place: '贵州省 · 黔东南州', type: '山地民居' },
    ];

    return photoRows.length ? [...photoRows, ...fallbackRows].slice(0, 8) : fallbackRows;
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-ink text-teal-50">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_36%_42%,rgba(35,214,199,0.18),transparent_34%),radial-gradient(circle_at_78%_42%,rgba(246,200,115,0.12),transparent_24%),linear-gradient(180deg,rgba(3,23,25,0.94),#031719_74%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(246,200,115,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(246,200,115,0.08)_1px,transparent_1px)] [background-size:42px_42px]" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-30" viewBox="0 0 1600 900" aria-hidden="true">
        <path d="M0 738 C130 640 220 680 320 586 C420 494 508 522 610 430 C744 310 880 318 1010 430 C1124 528 1224 506 1368 612 C1450 672 1512 688 1600 650" fill="none" stroke="#31d6c7" strokeWidth="1.2" opacity="0.42" />
        <path d="M170 778 C320 706 420 744 550 658 C720 548 830 596 960 506 C1120 398 1268 474 1430 388" fill="none" stroke="#f6c873" strokeWidth="1" opacity="0.24" />
        <circle cx="545" cy="420" r="250" fill="none" stroke="#31d6c7" strokeWidth="1" opacity="0.18" />
        <circle cx="545" cy="420" r="190" fill="none" stroke="#f6c873" strokeWidth="1" opacity="0.16" />
        <path d="M280 438 C380 360 496 326 614 352 C724 376 780 454 880 430 C792 508 708 558 594 560 C458 562 364 510 280 438 Z" fill="rgba(35,214,199,0.09)" stroke="#31d6c7" strokeWidth="1.2" opacity="0.6" />
        <path d="M64 760 H280 M84 760 V620 H250 V760 M104 620 L168 562 L232 620 M128 760 V682 H164 V760 M192 760 V682 H228 V760" fill="none" stroke="#f6c873" strokeWidth="1.4" opacity="0.28" />
        <path d="M982 706 H1180 M1008 706 V610 H1152 V706 M1028 610 L1080 568 L1132 610 M1048 706 V650 H1078 V706 M1110 706 V650 H1140 V706" fill="none" stroke="#31d6c7" strokeWidth="1.3" opacity="0.28" />
      </svg>
      <header className="relative z-10 border-b border-gold/20 bg-ink/38">
        <div className="mx-auto flex min-h-[110px] w-full max-w-[1840px] items-center justify-between gap-6 px-8">
          <div className="flex min-w-0 items-center gap-5">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded border border-jade/35 bg-jade/10 shadow-[0_0_24px_rgba(35,214,199,0.14)]">
              <BuildingMark />
            </div>
            <div className="min-w-0">
              <div className="font-display text-5xl font-semibold leading-none text-gold">栖境成章</div>
              <div className="mt-3 font-display text-xl tracking-[0.32em] text-gold/90">中国传统民居地域营造拾珍录</div>
            </div>
          </div>
          <div className="hidden min-w-0 items-center gap-8 lg:flex">
            <LoginMetric icon={<Database className="h-7 w-7 text-jade" />} label="数据样本" value="8155" />
            <LoginMetric icon={<Timer className="h-7 w-7 text-jade" />} label="时间范围" value="1911年前" />
            <LoginMetric icon={<Layers3 className="h-7 w-7 text-jade" />} label="数据来源" value="传统村落名录" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100dvh-110px)] w-full max-w-[1840px] grid-cols-1 items-center gap-10 px-8 py-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(420px,0.62fr)]">
        <section className="min-w-0 pl-0 lg:pl-6 lg:pt-10">
          <ResidenceGalleryStrip items={galleryItems} />

          <div className="relative z-20 mt-5 grid min-w-0 grid-cols-1 gap-4 px-6 md:grid-cols-3 lg:px-10">
            {features.map((feature) => (
              <button
                key={feature.title}
                type="button"
                onClick={() => onEnter(feature.tab)}
                className="panel-frame group min-w-0 rounded-md bg-ink/72 px-4 py-3 text-left backdrop-blur-sm transition hover:border-jade/60 hover:bg-jade/10 hover:shadow-[0_0_28px_rgba(35,214,199,0.18)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="shrink-0 [&_svg]:h-8 [&_svg]:w-8">{feature.icon}</div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-xl text-gold">{feature.title}</div>
                    <p className="mt-1 line-clamp-2 text-sm leading-snug text-teal-50/72">{feature.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

        </section>

        <aside className="panel-frame relative min-h-[560px] min-w-0 overflow-hidden rounded-lg bg-ink/70 p-9 shadow-[0_0_48px_rgba(35,214,199,0.14)]">
          <svg className="pointer-events-none absolute left-10 right-10 top-8 h-24 w-[calc(100%-5rem)] opacity-20" viewBox="0 0 420 100" aria-hidden="true">
            <path d="M20 80 H400 M48 80 V48 H372 V80 M72 48 L210 16 L348 48 M88 44 Q210 5 332 44 M120 80 V58 H156 V80 M264 80 V58 H300 V80" fill="none" stroke="#f6c873" strokeWidth="2" />
          </svg>
          <div className="relative z-10 mt-28 text-center font-display text-2xl text-gold">◆ 欢迎进入可视化大屏系统 ◆</div>
          <div className="relative z-10 mx-auto mt-6 h-px max-w-[320px] bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

          <button
            type="button"
            onClick={() => onEnter('overview')}
            className="relative z-10 mt-10 flex w-full items-center justify-center gap-5 rounded-md border border-jade bg-jade/14 px-6 py-6 font-display text-4xl text-gold shadow-[0_0_32px_rgba(35,214,199,0.28)] transition hover:bg-jade/20"
          >
            <ImageOff className="h-10 w-10 text-gold" />
            <span>进入大屏</span>
            <ChevronRight className="h-9 w-9 text-gold" />
          </button>

          <button
            type="button"
            onClick={() => onEnter('overview')}
            className="relative z-10 mt-8 flex w-full items-center justify-center gap-5 rounded-md border border-gold/35 bg-white/[0.025] px-6 py-4 font-display text-2xl text-teal-50/84 transition hover:border-jade/50 hover:text-gold"
          >
            <BookOpen className="h-7 w-7" />
            <span>演示入口</span>
            <ChevronRight className="h-7 w-7" />
          </button>

          <svg className="pointer-events-none absolute bottom-5 left-8 right-8 h-24 w-[calc(100%-4rem)] opacity-18" viewBox="0 0 420 100" aria-hidden="true">
            <path d="M16 78 C70 42 100 86 160 56 C220 28 250 74 310 42 C350 20 380 36 410 26" fill="none" stroke="#31d6c7" strokeWidth="1.3" />
            <path d="M150 82 H270 M172 82 V60 H248 V82 M188 60 L210 44 L232 60 M198 82 V70 H222 V82" fill="none" stroke="#f6c873" strokeWidth="1.6" />
          </svg>
        </aside>
      </main>
    </div>
  );
}

type GalleryItem = {
  src: string;
  title: string;
  place: string;
  type?: string;
};

function ResidenceGalleryStrip({ items }: { items: GalleryItem[] }) {
  const galleryItems = items.length ? items : [{ src: '', title: '传统民居样本', place: '中国传统村落' }];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (galleryItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % galleryItems.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [galleryItems.length]);

  const activeItem = galleryItems[activeIndex] ?? galleryItems[0];

  return (
    <div className="relative z-10 min-h-[620px] w-full min-w-0 overflow-hidden bg-[radial-gradient(circle_at_44%_42%,rgba(35,214,199,0.13),transparent_36%),radial-gradient(circle_at_32%_68%,rgba(246,200,115,0.08),transparent_30%)]">
      <div className="pointer-events-none absolute inset-0 opacity-18 [background-image:linear-gradient(rgba(246,200,115,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(246,200,115,0.08)_1px,transparent_1px)] [background-size:44px_44px]" />
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full opacity-20" viewBox="0 0 980 120" aria-hidden="true">
        <path d="M0 94 C94 62 148 88 238 52 C342 10 430 72 548 38 C676 2 756 80 980 22" fill="none" stroke="#31d6c7" strokeWidth="1.2" />
        <path d="M62 112 H210 M82 112 V70 H190 V112 M100 70 L136 42 L172 70 M114 112 V88 H134 V112 M156 112 V88 H176 V112" fill="none" stroke="#f6c873" strokeWidth="1.4" />
      </svg>

      <ResidenceGalleryCard
        key={`${activeItem.title}-${activeIndex}-main`}
        item={activeItem}
        featured
        className="absolute left-[48%] top-12 h-[430px] w-[min(88%,980px)] -translate-x-1/2"
      />

      <div className="absolute left-[7%] right-[7%] top-[502px] z-20 flex min-w-0 gap-3 overflow-hidden rounded-lg border border-jade/20 bg-ink/56 p-3 shadow-[0_0_28px_rgba(35,214,199,0.12)] backdrop-blur-sm">
        {galleryItems.slice(0, 8).map((item, index) => (
          <button
            key={`${item.title}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={`panel-frame relative h-[78px] min-w-0 flex-1 overflow-hidden rounded-md border p-1 transition ${
              index === activeIndex
                ? 'border-gold/75 bg-gold/10 shadow-[0_0_18px_rgba(35,214,199,0.28)]'
                : 'border-jade/18 bg-ink/58 opacity-58 hover:opacity-85'
            }`}
            aria-label={`切换到${item.title}`}
          >
            <GalleryImage item={item} className="h-full w-full rounded object-cover" compact />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/76 via-transparent to-transparent" />
            <span className="absolute bottom-1 left-2 right-2 truncate text-left text-xs text-gold">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ResidenceGalleryCard({ item, featured = false, className = '' }: { item: GalleryItem; featured?: boolean; className?: string }) {
  return (
    <article
      className={`panel-frame relative shrink-0 overflow-hidden rounded-xl border border-gold/45 bg-ink/72 p-2 shadow-[0_0_36px_rgba(35,214,199,0.20)] transition-all duration-700 ${featured ? 'opacity-100 shadow-[0_0_52px_rgba(35,214,199,0.26)]' : ''} ${className}`}
    >
      <div className="relative h-full overflow-hidden rounded-lg border border-jade/15 bg-jade/8">
        <GalleryImage item={item} className="h-full w-full object-cover object-[center_45%] transition duration-[1400ms] ease-out scale-[1.02]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,23,25,0.08),rgba(3,23,25,0.18)_44%,rgba(3,23,25,0.82)),radial-gradient(circle_at_35%_20%,rgba(35,214,199,0.18),transparent_42%)]" />
        <div className="absolute inset-x-8 bottom-7 min-w-0">
          <div className="font-display text-4xl text-gold drop-shadow-[0_0_18px_rgba(246,200,115,0.22)]">{item.title}</div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-lg text-teal-50/88">
            <span>{item.place || '传统民居样本'}</span>
            <span className="rounded border border-gold/35 bg-gold/12 px-2 py-0.5 text-base text-gold">{item.type || '传统民居'}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function GalleryImage({ item, className, compact = false }: { item: GalleryItem; className?: string; compact?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!item.src || failed) {
    return (
      <div className={`grid place-items-center bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.14),transparent_58%)] ${className || ''}`}>
        <BuildingSketch small={compact} />
      </div>
    );
  }
  return (
    <img
      src={item.src}
      alt={item.title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function LoginMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-l border-gold/25 pl-8">
      {icon}
      <div className="min-w-0">
        <div className="text-sm text-teal-100/62">{label}</div>
        <div className="truncate font-display text-2xl text-gold">{value}</div>
      </div>
    </div>
  );
}

function BuildingMark({ small = false }: { small?: boolean }) {
  return (
    <svg className={small ? 'h-8 w-8 text-gold' : 'h-14 w-14 text-gold'} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 52 H54 M16 52 V30 H48 V52 M20 30 L32 16 L44 30 M22 27 H42 M25 52 V39 H32 V52 M38 52 V39 H45 V52" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 34 H44 M20 40 H44" fill="none" stroke="#31d6c7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function OverviewPage() {
  return (
    <div className="overview-screen grid w-full min-w-0 flex-1 grid-cols-1 gap-2 lg:h-auto lg:grid-cols-12 lg:grid-rows-[96px_400px_150px] lg:gap-2 xl:grid-rows-[96px_430px_170px] xl:gap-3 2xl:grid-rows-[104px_460px_190px]">
      <section className="min-w-0 lg:col-span-3 lg:row-span-1">
        <div className="flex h-full min-w-0 flex-col justify-center">
          <p className="text-sm font-semibold text-jade/90">第一屏</p>
          <h2 className="mt-1 font-display text-3xl font-semibold leading-tight tracking-normal text-gold lg:text-4xl">
            第一屏：观居览势
          </h2>
          <p className="mt-2 text-base leading-snug text-teal-50/78 lg:text-lg">
            八千余处传统民居样本的空间分布与总体格局
          </p>
        </div>
      </section>

      <section className="grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 lg:col-span-9 lg:row-span-1 lg:grid-cols-4 xl:gap-3">
        {statCards.map((card) => (
          <StatCard key={card.label} card={card} />
        ))}
      </section>

      <section className="min-h-0 min-w-0 lg:col-span-3 lg:row-start-2">
        <ChartCard
          title="六批次收录节奏"
          subtitle="按公布批次统计传统村落样本"
          option={batchOption()}
          className="h-full"
          chartClassName="lg:h-[calc(100%-58px)] 2xl:h-[calc(100%-64px)]"
        />
      </section>

      <section className="min-h-0 min-w-0 lg:col-span-6 lg:row-start-2">
        <ChinaMapChart data={provinceStats} total={totalSamples} />
      </section>

      <section className="min-h-0 min-w-0 lg:col-span-3 lg:row-start-2">
        <ChartCard
          title="省份样本 Top10"
          subtitle="按省级行政区统计样本数量"
          option={provinceTopOption()}
          className="h-full"
          chartClassName="lg:h-[calc(100%-58px)] 2xl:h-[calc(100%-64px)]"
        />
      </section>

      <section className="min-h-0 min-w-0 lg:col-span-8 lg:row-start-3">
        <RegionSharePanel />
      </section>

      <section className="min-h-0 min-w-0 lg:col-span-4 lg:row-start-3">
        <CleanDataNotes />
      </section>
    </div>
  );
}

type RegionFilters = {
  region: string;
  province: string;
  batch: string;
  dimension: string;
};

type ProvinceProfile = {
  province: string;
  total: number;
  region: string;
  residenceType: string;
  material: string;
  roof: string;
  layout: string;
  tags: string[];
  radar: number[];
};

const regionScreenOrder = ['华北', '华东', '华中', '华南', '西南', '西北', '东北'];
const dimensionOptions = [
  { key: '全部维度', label: '全部维度' },
  { key: 'residence_type', label: '民居类型' },
  { key: 'roof_type', label: '屋顶类型' },
  { key: 'main_material', label: '主要材料' },
  { key: 'layout_type', label: '布局类型' },
] as const;

const dimensionLabelMap = new Map<string, string>(dimensionOptions.map((item) => [item.key, item.label]));

function RegionPageV2() {
  const [filters, setFilters] = useState<RegionFilters>({
    region: '全部区域',
    province: '全部省份',
    batch: '全部批次',
    dimension: '全部维度',
  });
  const profile = filters.province === '全部省份' ? getRegionOverviewProfile(filters.region) : getProvinceProfile(filters.province);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-12 2xl:gap-4">
      <section className="min-w-0 xl:col-span-12">
        <div className="mb-2 grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(340px,0.95fr)_minmax(0,2.4fr)] xl:items-end">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-jade/90">第二屏</p>
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-normal text-gold lg:text-4xl">第二屏：因域见形</h2>
            <p className="mt-2 text-base leading-snug text-teal-50/78 lg:text-lg">从地域差异观察传统民居的类型、屋顶、材料与布局</p>
          </div>
          <RegionInsightStrip filters={filters} profile={profile} />
        </div>
        <RegionFilterBar filters={filters} onChange={setFilters} />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <RegionDivisionList />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-6">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Layers3 className="h-5 w-5 text-jade" />} title="地域特征矩阵" subtitle="民居类型、屋顶、材料与布局在各地域中的样本差异" />
          <HeatmapGroupLegend dimensionFilter={filters.dimension} />
          <div className="flex h-[430px] min-w-0 flex-col 2xl:h-[470px]">
            <div className="min-h-0 min-w-0 flex-1">
              <ResponsiveChart option={regionHeatmapOption(filters.region, filters.dimension)} />
            </div>
            <HeatmapScaleLegend />
          </div>
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <RegionProvincePortrait profile={profile} />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-8">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Route className="h-5 w-5 text-jade" />} title="地域影响民居形态的路径" subtitle="区域 / 省份 → 民居类型 → 主要材料 → 屋顶类型" />
          <RegionMainPathDiagram regionFilter={filters.region} />
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-4">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Radar className="h-5 w-5 text-jade" />} title="地域营造特征画像" subtitle={`${profile.province} 的综合形态倾向`} />
          <div className="h-[330px] min-w-0 2xl:h-[370px]">
            <ResponsiveChart option={regionRadarProfileOption(profile)} />
          </div>
        </PanelFrame>
      </section>

      <section className="min-w-0 xl:col-span-12">
        <PanelFrame className="overflow-hidden p-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded border border-gold/35 bg-gold/10 font-display text-gold">图</span>
            <p className="min-w-0 font-display text-xl tracking-normal text-gold">
              地域并非地理标签，而是影响材料、屋顶、布局与民居类型形成的关键变量。
            </p>
          </div>
        </PanelFrame>
      </section>
    </div>
  );
}

function PanelTitle({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className={panelStyles.compactTitleBar}>
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold 2xl:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-1 truncate text-xs text-teal-100/65">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function RegionInsightStrip({ filters, profile }: { filters: RegionFilters; profile: ProvinceProfile }) {
  const dominantRegion = [...regionTotals].sort((a, b) => b.count - a.count)[0];
  const activeRegion = filters.region === '全部区域' ? dominantRegion : regionTotals.find((row) => row.region === filters.region) ?? dominantRegion;
  const featureRows = getDimensionRows(filters.dimension, filters.region).sort((a, b) => b.count - a.count);
  const topFeature = featureRows[0];
  const secondFeature = featureRows.find((row) => row.value !== topFeature?.value);
  const difference = topFeature && secondFeature ? Math.min(0.99, (topFeature.count - secondFeature.count) / Math.max(1, topFeature.count)) : 0.68;
  const cards = [
    {
      label: '主导区域',
      value: activeRegion.region,
      detail: `${activeRegion.count.toLocaleString()} 处`,
      icon: <TrendingUp className="h-5 w-5 text-jade" />,
      percent: activeRegion.count / Math.max(1, dominantRegion.count),
    },
    {
      label: profile.province.includes('概览') ? '当前范围' : '优势省份',
      value: profile.province,
      detail: `${profile.total.toLocaleString()} 处`,
      icon: <MapPinned className="h-5 w-5 text-sky-300" />,
      percent: profile.total / Math.max(1, activeRegion.count),
    },
    {
      label: '高频特征',
      value: topFeature?.value ?? profile.residenceType,
      detail: dimensionLabelMap.get(topFeature?.analysis_dimension ?? 'residence_type') ?? '民居类型',
      icon: <Layers3 className="h-5 w-5 text-gold" />,
      percent: topFeature ? topFeature.count / Math.max(1, activeRegion.count) : 0.5,
    },
    {
      label: '差异强度',
      value: difference.toFixed(2),
      detail: 'Top1 / Top2 差值',
      icon: <Activity className="h-5 w-5 text-emerald-300" />,
      percent: difference,
    },
  ];

  return (
    <div className="grid min-w-0 grid-cols-2 gap-2 2xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="panel-frame min-w-0 rounded-md bg-ink/62 p-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded border border-jade/25 bg-white/[0.035]">{card.icon}</span>
            <div className="min-w-0">
              <div className="truncate text-xs text-teal-100/62">{card.label}</div>
              <div className="truncate font-display text-xl font-semibold leading-tight text-gold">{card.value}</div>
            </div>
          </div>
          <div className="mt-2 flex min-w-0 items-center justify-between gap-2 text-xs">
            <span className="truncate text-teal-100/62">{card.detail}</span>
            <span className="text-jade">{Math.round(Math.min(1, card.percent) * 100)}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-white/10">
            <div className={chartTheme.regionProgress} style={{ width: `${Math.max(5, Math.min(1, card.percent) * 100)}%` }} />
          </div>
        </article>
      ))}
    </div>
  );
}

function RegionFilterBar({ filters, onChange }: { filters: RegionFilters; onChange: (filters: RegionFilters) => void }) {
  const provinces = ['全部省份', ...Array.from(new Set(regionalRows.map((row) => row.province))).sort()];
  const controls = [
    { key: 'region', label: '区域', options: ['全部区域', ...regionScreenOrder] },
    { key: 'province', label: '省份', options: provinces },
    { key: 'batch', label: '批次', options: ['全部批次', '第一批', '第二批', '第三批', '第四批', '第五批', '第六批'] },
    { key: 'dimension', label: '特征维度', options: dimensionOptions.map((item) => item.key) },
  ] as const;

  return (
    <PanelFrame className="p-3">
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {controls.map((control) => (
          <label key={control.key} className="flex min-w-0 items-center gap-3 rounded-md border border-jade/20 bg-white/[0.035] px-3 py-2">
            <Filter className="h-4 w-4 shrink-0 text-jade" />
            <span className="shrink-0 font-display text-base text-gold">{control.label}</span>
            <select
              value={filters[control.key]}
              onChange={(event) => onChange({ ...filters, [control.key]: event.target.value })}
              className="min-w-0 flex-1 rounded border border-jade/25 bg-ink/80 px-2 py-1 text-sm text-teal-50 outline-none"
            >
              {control.options.map((option) => (
                <option key={option} value={option}>
                  {dimensionLabelMap.get(option) ?? option}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </PanelFrame>
  );
}

function RegionDivisionList() {
  const max = Math.max(...regionTotals.map((row) => row.count));
  const rows = regionScreenOrder.map((region) => regionTotals.find((row) => row.region === region) ?? { region, count: 0 });
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<Layers3 className="h-5 w-5 text-jade" />} title="地域分区列表" subtitle="按区域统计样本规模与占比" />
      <div className="mt-3 flex min-w-0 flex-col gap-2">
        {rows.map((row) => {
          const percent = totalSamples ? (row.count / totalSamples) * 100 : 0;
          return (
            <article key={row.region} className="min-w-0 rounded-md border border-jade/15 bg-white/[0.035] p-3">
              <div className="flex min-w-0 items-center justify-between gap-3">
                <span className="truncate font-display text-lg text-teal-50">{row.region}</span>
                <span className="shrink-0 font-display text-xl text-gold">{row.count.toLocaleString()}</span>
              </div>
              <div className="mt-1 text-xs text-gold/90">{percent.toFixed(2)}%</div>
              <div className="mt-2 h-2 overflow-hidden rounded bg-white/10">
                <div className={chartTheme.regionProgress} style={{ width: `${Math.max(4, (row.count / max) * 100)}%` }} />
              </div>
            </article>
          );
        })}
      </div>
    </PanelFrame>
  );
}

function RegionProvincePortrait({ profile }: { profile: ProvinceProfile }) {
  const facts = [
    ['样本数量', profile.total.toLocaleString()],
    ['主要民居类型', profile.residenceType],
    ['主要材料', profile.material],
    ['主要屋顶', profile.roof],
    ['主要布局', profile.layout],
  ];

  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<MapPinned className="h-5 w-5 text-jade" />} title="省份特征画像" subtitle="未选择省份时显示范围概览，可通过筛选切换" />
      <div className="mt-3 rounded-md border border-gold/25 bg-gold/10 p-3">
        <div className="font-display text-3xl font-semibold tracking-normal text-gold">{profile.province}</div>
        <div className="mt-1 text-sm text-teal-100/70">{profile.region}</div>
      </div>
      <dl className="mt-3 grid min-w-0 grid-cols-1 gap-2">
        {facts.map(([label, value]) => (
          <div key={label} className="grid min-w-0 grid-cols-[86px_minmax(0,1fr)] gap-2 rounded border border-jade/15 bg-white/[0.03] px-3 py-2 text-sm">
            <dt className="text-teal-100/58">{label}</dt>
            <dd className="truncate text-gold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex min-w-0 flex-wrap gap-2">
        {profile.tags.map((tag) => (
          <span key={tag} className="min-w-0 rounded border border-jade/20 bg-jade/10 px-2 py-1 text-xs text-teal-50">
            {tag}
          </span>
        ))}
      </div>
    </PanelFrame>
  );
}

function HeatmapGroupLegend({ dimensionFilter }: { dimensionFilter: string }) {
  const items = dimensionOptions.filter((item) => item.key !== '全部维度' && (dimensionFilter === '全部维度' || item.key === dimensionFilter));
  return (
    <div className="mt-2 grid min-w-0 grid-cols-2 gap-2 xl:grid-cols-4">
      {items.map((item, index) => (
        <div key={item.key} className="min-w-0 rounded border border-jade/15 bg-white/[0.03] px-2 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2 w-8 shrink-0 rounded"
              style={{ background: ['#31d6c7', '#58a6e7', '#f6c873', '#75c77e'][index % 4] }}
            />
            <span className="truncate font-display text-sm text-gold">{item.label}</span>
          </div>
          <p className="mt-1 truncate text-[11px] text-teal-100/58">横轴第 {index + 1} 组特征</p>
        </div>
      ))}
    </div>
  );
}

function HeatmapScaleLegend() {
  return (
    <div className="mx-auto mt-2 flex w-full max-w-[360px] shrink-0 items-center gap-3 px-2">
      <span className="shrink-0 text-xs text-teal-100/70">低</span>
      <div className="h-2 min-w-0 flex-1 rounded-full bg-gradient-to-r from-[#0b3a3f] via-[#19d3c5] to-[#d8a84e] shadow-[0_0_14px_rgba(35,214,199,0.18)]" />
      <span className="shrink-0 text-xs text-gold">高</span>
    </div>
  );
}

function RegionFlowDiagram({ regionFilter }: { regionFilter: string }) {
  const flow = getRegionFlowData(regionFilter);
  const columns = [
    { title: '地域', items: flow.regions, x: 7, tone: 'jade' },
    { title: '民居类型', items: flow.types, x: 35, tone: 'gold' },
    { title: '主要材料', items: flow.materials, x: 63, tone: 'jade' },
    { title: '屋顶类型', items: flow.roofs, x: 88, tone: 'sky' },
  ] as const;
  const palette = ['#31d6c7', '#f6c873', '#58a6e7', '#a66ae8', '#75c77e'];
  const nodeByName = new Map(flow.nodes.map((node) => [node.name, node]));

  return (
    <div className="relative mt-3 h-[330px] min-w-0 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.12),transparent_64%)] 2xl:h-[370px]">
      <div className="map-grid absolute inset-0 opacity-60" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {flow.links.map((link, index) => {
          const source = nodeByName.get(link.source);
          const target = nodeByName.get(link.target);
          if (!source || !target) return null;
          const width = Math.max(0.35, Math.min(2.6, link.value / flow.maxLinkValue * 2.6));
          const color = palette[index % palette.length];
          return (
            <path
              key={`${link.source}-${link.target}-${index}`}
              d={`M ${source.x + 9} ${source.y} C ${source.x + 18} ${source.y}, ${target.x - 18} ${target.y}, ${target.x - 9} ${target.y}`}
              fill="none"
              stroke={color}
              strokeWidth={width}
              strokeOpacity={0.28 + Math.min(0.36, link.value / flow.maxLinkValue * 0.36)}
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 grid grid-cols-4 gap-4 px-4 py-3">
        {columns.map((column) => (
          <div key={column.title} className="flex min-w-0 flex-col">
            <div className="mb-2 border-b border-gold/25 pb-1 text-center font-display text-base text-gold">{column.title}</div>
            <div className="flex min-w-0 flex-1 flex-col justify-around gap-2">
              {column.items.map((item, index) => (
                <div
                  key={item.name}
                  className={`relative min-w-0 rounded-md border px-2 py-1.5 text-center shadow-[0_0_18px_rgba(35,214,199,0.1)] ${
                    column.tone === 'gold'
                      ? 'border-gold/35 bg-gold/12'
                      : column.tone === 'sky'
                        ? 'border-sky-300/30 bg-sky-400/10'
                        : 'border-jade/25 bg-jade/10'
                  }`}
                >
                  <div className="truncate font-display text-sm text-teal-50 2xl:text-base">{item.name}</div>
                  <div className="mt-0.5 text-[11px] text-gold/85">{item.value.toLocaleString()}</div>
                  <span className="absolute -left-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-jade shadow-[0_0_10px_rgba(49,214,199,0.8)]" />
                  <span className="absolute -right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(246,200,115,0.8)]" />
                  {index === 0 ? <span className="absolute right-1 top-1 text-[10px] text-gold/65">Top</span> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RegionMainPathDiagram({ regionFilter }: { regionFilter: string }) {
  const flow = getRegionFlowData(regionFilter);
  const palette = ['#31d6c7', '#f6c873', '#58a6e7', '#a66ae8', '#75c77e', '#7bd88f'];
  const paths = flow.regions.slice(0, 6).map((region, index) => {
    const type = flow.types[index % Math.max(1, flow.types.length)] ?? flow.types[0];
    const material = flow.materials[index % Math.max(1, flow.materials.length)] ?? flow.materials[0];
    const roof = flow.roofs[index % Math.max(1, flow.roofs.length)] ?? flow.roofs[0];
    const strength = Math.max(region.value, type?.value ?? 0, material?.value ?? 0, roof?.value ?? 0);
    return {
      id: `${region.name}-${type?.name}-${material?.name}-${roof?.name}`,
      color: palette[index % palette.length],
      strength,
      secondary: Math.max(2, Math.round((flow.links.length - index) / 3)),
      nodes: [
        { label: '地域', name: region.name, value: region.value },
        { label: '民居类型', name: type?.name ?? '未明确', value: type?.value ?? 0 },
        { label: '主要材料', name: material?.name ?? '未明确', value: material?.value ?? 0 },
        { label: '屋顶类型', name: roof?.name ?? '未明确', value: roof?.value ?? 0 },
      ],
    };
  });
  const maxStrength = Math.max(1, ...paths.map((path) => path.strength));

  return (
    <div className="relative mt-3 h-[330px] min-w-0 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.12),transparent_64%)] p-3 2xl:h-[370px]">
      <div className="map-grid absolute inset-0 opacity-55" />
      <div className="relative z-10 grid h-full min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2">
        <div className="grid min-w-0 grid-cols-[0.8fr_1fr_1fr_1fr_auto] gap-2 border-b border-gold/20 pb-1 text-center font-display text-sm text-gold">
          <span>地域</span>
          <span>民居类型</span>
          <span>主要材料</span>
          <span>屋顶类型</span>
          <span>补充</span>
        </div>
        <div className="flex min-w-0 flex-col justify-around gap-2">
          {paths.map((path) => {
            const lineWidth = 2 + (path.strength / maxStrength) * 5;
            return (
              <div key={path.id} className="relative grid min-w-0 grid-cols-[0.8fr_1fr_1fr_1fr_auto] items-center gap-2">
                <div className="pointer-events-none absolute left-[14%] right-[13%] top-1/2 h-px -translate-y-1/2" style={{ background: `linear-gradient(90deg, ${path.color}22, ${path.color}, ${path.color}55)` }} />
                <div className="pointer-events-none absolute left-[14%] right-[13%] top-1/2 -translate-y-1/2 rounded-full blur-[2px]" style={{ height: lineWidth, backgroundColor: `${path.color}66` }} />
                {path.nodes.map((node, nodeIndex) => (
                  <div key={`${path.id}-${node.label}`} className="relative z-10 min-w-0 rounded-md border border-jade/20 bg-ink/82 px-2 py-1.5 text-center shadow-[0_0_16px_rgba(35,214,199,0.08)]">
                    <div className="truncate font-display text-sm text-teal-50 2xl:text-base">{node.name}</div>
                    <div className="mt-0.5 text-[11px] text-gold/85">{node.value.toLocaleString()}</div>
                    {nodeIndex === 0 ? <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full shadow-[0_0_10px_rgba(49,214,199,0.85)]" style={{ backgroundColor: path.color }} /> : null}
                    {nodeIndex === path.nodes.length - 1 ? <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_rgba(246,200,115,0.85)]" /> : null}
                  </div>
                ))}
                <div className="relative z-10 min-w-[82px] rounded border border-gold/20 bg-gold/10 px-2 py-1 text-center text-[11px] text-gold">
                  次级关联 {path.secondary}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function getDimensionRows(dimension: string, region = '全部区域', province?: string) {
  return regionalRows.filter((row) => {
    if (dimension !== '全部维度' && row.analysis_dimension !== dimension) return false;
    if (region !== '全部区域' && row.region !== region) return false;
    if (province && row.province !== province) return false;
    return row.value && row.value !== '未明确';
  });
}

function topFeature(dimension: string, province: string) {
  const rows = getDimensionRows(dimension, '全部区域', province);
  return [...rows].sort((a, b) => b.count - a.count)[0]?.value ?? '未明确';
}

function getProvinceProfile(province: string): ProvinceProfile {
  const rows = regionalRows.filter((row) => row.province === province);
  const total = rows
    .filter((row) => row.analysis_dimension === 'residence_type')
    .reduce((sum, row) => sum + row.count, 0);
  const region = rows[0]?.region ?? '华东';
  const residenceType = topFeature('residence_type', province);
  const material = topFeature('main_material', province);
  const roof = topFeature('roof_type', province);
  const layout = topFeature('layout_type', province);
  const tags = [region, residenceType, material, roof, layout].filter((item) => item && item !== '未明确').slice(0, 6);

  return {
    province,
    total,
    region,
    residenceType,
    material,
    roof,
    layout,
    tags,
    radar: [
      scoreByKeyword([residenceType, layout], ['合院', '院']),
      scoreByKeyword([material], ['木']),
      scoreByKeyword([roof, layout, residenceType], ['山', '坡', '悬', '吊脚', '干栏']),
      scoreByKeyword([layout, residenceType], ['围', '合院', '院']),
      scoreByKeyword([layout, residenceType], ['街', '巷', '排']),
      scoreByKeyword([layout, residenceType, roof], ['水', '桥', '干栏']),
    ],
  };
}

function getRegionOverviewProfile(regionFilter: string): ProvinceProfile {
  const isAllRegion = regionFilter === '全部区域';
  const total = isAllRegion ? totalSamples : (regionTotals.find((row) => row.region === regionFilter)?.count ?? 0);
  const getTopValue = (dimension: string) => {
    const rows = getDimensionRows(dimension, regionFilter);
    return [...rows].sort((a, b) => b.count - a.count)[0]?.value ?? '未明确';
  };
  const residenceType = getTopValue('residence_type');
  const material = getTopValue('main_material');
  const roof = getTopValue('roof_type');
  const layout = getTopValue('layout_type');
  const region = isAllRegion ? '全部区域' : regionFilter;
  const tags = [region, residenceType, material, roof, layout].filter((item) => item && item !== '未明确').slice(0, 6);

  return {
    province: isAllRegion ? '全国概览' : `${regionFilter}概览`,
    total,
    region,
    residenceType,
    material,
    roof,
    layout,
    tags,
    radar: [
      scoreByKeyword([residenceType, layout], ['合院', '院']),
      scoreByKeyword([material], ['木']),
      scoreByKeyword([roof, layout, residenceType], ['山', '坡', '悬', '吊脚', '干栏']),
      scoreByKeyword([layout, residenceType], ['围', '合院', '院']),
      scoreByKeyword([layout, residenceType], ['街', '巷', '排']),
      scoreByKeyword([layout, residenceType, roof], ['水', '桥', '干栏']),
    ],
  };
}

function getRegionFlowData(regionFilter: string) {
  const scopeRegions = regionFilter === '全部区域' ? regionScreenOrder : [regionFilter];
  const topBy = (dimension: string, limit: number) => {
    const totals = new Map<string, number>();
    for (const row of regionalRows) {
      if (!scopeRegions.includes(row.region) || row.analysis_dimension !== dimension || row.value === '未明确') continue;
      totals.set(row.value, (totals.get(row.value) ?? 0) + row.count);
    }
    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([name, value]) => ({ name, value }));
  };
  const regions = scopeRegions.map((region) => ({
    name: region,
    value: regionTotals.find((row) => row.region === region)?.count ?? 0,
  })).sort((a, b) => b.value - a.value).slice(0, 6);
  const types = topBy('residence_type', 5);
  const materials = topBy('main_material', 5);
  const roofs = topBy('roof_type', 5);
  const buildNodes = (items: Array<{ name: string; value: number }>, x: number) =>
    items.map((item, index) => ({ ...item, x, y: 18 + index * (64 / Math.max(1, items.length - 1)) }));
  const nodes = [
    ...buildNodes(regions, 7),
    ...buildNodes(types, 35),
    ...buildNodes(materials, 63),
    ...buildNodes(roofs, 88),
  ];
  const links: Array<{ source: string; target: string; value: number }> = [];

  for (const region of regions) {
    for (const type of types.slice(0, 4)) {
      const value = regionalRows
        .filter((row) => row.region === region.name && row.analysis_dimension === 'residence_type' && row.value === type.name)
        .reduce((sum, row) => sum + row.count, 0);
      if (value > 0) links.push({ source: region.name, target: type.name, value });
    }
  }
  connectFlowItems(types, materials, links);
  connectFlowItems(materials, roofs, links);

  return {
    regions,
    types,
    materials,
    roofs,
    nodes,
    links,
    maxLinkValue: Math.max(1, ...links.map((link) => link.value)),
  };
}

function connectFlowItems(
  sourceItems: Array<{ name: string; value: number }>,
  targetItems: Array<{ name: string; value: number }>,
  links: Array<{ source: string; target: string; value: number }>,
) {
  const totalTarget = targetItems.reduce((sum, item) => sum + item.value, 0) || 1;
  for (const source of sourceItems.slice(0, 5)) {
    for (const target of targetItems.slice(0, 4)) {
      const value = Math.round((source.value * target.value) / totalTarget);
      if (value > 8) links.push({ source: source.name, target: target.name, value });
    }
  }
}

function scoreByKeyword(values: string[], keywords: string[]) {
  const text = values.join('');
  const hit = keywords.filter((keyword) => text.includes(keyword)).length;
  return Math.min(100, 42 + hit * 22 + Math.round(text.length % 14));
}

function regionHeatmapOption(regionFilter: string, dimensionFilter: string): EChartsOption {
  const dimensions = dimensionOptions.filter((item) => item.key !== '全部维度' && (dimensionFilter === '全部维度' || item.key === dimensionFilter));
  const yRegions = regionFilter === '全部区域' ? regionScreenOrder : [regionFilter];
  const xItems = dimensions.flatMap((dimension) => {
    const rows = getDimensionRows(dimension.key, regionFilter);
    const totals = new Map<string, number>();
    for (const row of rows) totals.set(row.value, (totals.get(row.value) ?? 0) + row.count);
    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, dimensionFilter === '全部维度' ? 3 : 10)
      .map(([value]) => ({ dimension: dimension.key, label: dimension.label, value, display: `${dimension.label}\n${value}` }));
  });
  const data = xItems.flatMap((item, xIndex) =>
    yRegions.map((region, yIndex) => {
      const value = regionalRows
        .filter((row) => row.region === region && row.analysis_dimension === item.dimension && row.value === item.value)
        .reduce((sum, row) => sum + row.count, 0);
      return [xIndex, yIndex, value, item.label, item.value, region];
    }),
  );
  const max = Math.max(1, ...data.map((item) => Number(item[2])));

  return {
    tooltip: {
      position: 'top',
      backgroundColor: chartTheme.tooltipBackground,
      borderColor: chartTheme.tooltipBorder,
      textStyle: { color: chartTheme.textGold },
      formatter: (params) => {
        const value = (params as { value: Array<string | number> }).value;
        const count = Number(value[2]);
        const regionTotal = regionTotals.find((row) => row.region === value[5])?.count ?? totalSamples;
        const percent = regionTotal ? ((count / regionTotal) * 100).toFixed(2) : '0.00';
        return `${value[5]}<br/>${value[3]}：${value[4]}<br/>样本数：${count}<br/>占比：${percent}%`;
      },
    },
    grid: { top: 28, right: 18, bottom: 82, left: 54, containLabel: true },
    xAxis: {
      type: 'category',
      data: xItems.map((item) => item.display),
      axisLabel: {
        color: '#dffdf5',
        fontSize: 10,
        interval: 0,
        lineHeight: 14,
        formatter: (value: string) => {
          const [group, name] = value.split('\n');
          return `{group|${group}}\n{name|${name}}`;
        },
        rich: {
          group: { color: '#f6c873', fontSize: 10, fontWeight: 700, lineHeight: 16 },
          name: { color: '#dffdf5', fontSize: 10, lineHeight: 14 },
        },
      },
      axisLine: { lineStyle: { color: 'rgba(116,242,214,0.28)' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'category',
      data: yRegions,
      axisLabel: { color: '#f4e7c5', fontSize: 12 },
      axisLine: { lineStyle: { color: 'rgba(116,242,214,0.28)' } },
      axisTick: { show: false },
    },
    visualMap: {
      show: false,
      min: 0,
      max,
      inRange: { color: chartTheme.heatRange },
    },
    series: [
      {
        type: 'heatmap',
        data,
        label: { show: true, color: '#f7e7bd', fontSize: 10, formatter: (params) => String((params as { value: unknown[] }).value[2] || '') },
        itemStyle: { borderColor: 'rgba(3,23,25,0.9)', borderWidth: 2 },
        emphasis: { itemStyle: { borderColor: '#f6c873', borderWidth: 1.5 } },
      },
    ],
  };
}

function regionSankeyOption(regionFilter: string): EChartsOption {
  const scopeRows = regionalRows.filter((row) => regionFilter === '全部区域' || row.region === regionFilter);
  const scopeRegions = regionFilter === '全部区域' ? regionScreenOrder : [regionFilter];
  const nodes = new Map<string, { name: string; depth?: number }>();
  const links: Array<{ source: string; target: string; value: number }> = [];
  const addNode = (name: string, depth: number) => nodes.set(name, { name, depth });
  const topBy = (dimension: string, limit: number) => {
    const totals = new Map<string, number>();
    for (const row of scopeRows) {
      if (row.analysis_dimension === dimension && row.value !== '未明确') totals.set(row.value, (totals.get(row.value) ?? 0) + row.count);
    }
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
  };
  const types = topBy('residence_type', 5);
  const materials = topBy('main_material', 5);
  const roofs = topBy('roof_type', 5);

  scopeRegions.forEach((region) => addNode(region, 0));
  types.forEach(([name]) => addNode(name, 1));
  materials.forEach(([name]) => addNode(name, 2));
  roofs.forEach(([name]) => addNode(name, 3));

  for (const region of scopeRegions) {
    for (const [type] of types.slice(0, 4)) {
      const value = regionalRows.filter((row) => row.region === region && row.analysis_dimension === 'residence_type' && row.value === type).reduce((sum, row) => sum + row.count, 0);
      if (value > 0) links.push({ source: region, target: type, value });
    }
  }
  connectTopNodes(types, materials, links);
  connectTopNodes(materials, roofs, links);

  return {
    tooltip: { trigger: 'item', backgroundColor: chartTheme.tooltipBackground, borderColor: chartTheme.tooltipBorder, textStyle: { color: chartTheme.textGold } },
    color: ['#31d6c7', '#f6c873', '#75c77e', '#58a6e7', '#a66ae8'],
    series: [
      {
        type: 'sankey',
        data: [...nodes.values()],
        links,
        nodeWidth: 14,
        nodeGap: 10,
        top: 18,
        bottom: 18,
        left: 8,
        right: 20,
        lineStyle: { color: 'gradient', curveness: 0.5, opacity: 0.42 },
        label: { color: '#f7e0b5', fontSize: 11 },
        emphasis: { focus: 'adjacency' },
      },
    ],
  };
}

function connectTopNodes(source: Array<[string, number]>, target: Array<[string, number]>, links: Array<{ source: string; target: string; value: number }>) {
  const totalTarget = target.reduce((sum, [, value]) => sum + value, 0) || 1;
  for (const [sourceName, sourceValue] of source.slice(0, 5)) {
    for (const [targetName, targetValue] of target.slice(0, 4)) {
      const value = Math.round((sourceValue * targetValue) / totalTarget);
      if (value > 8) links.push({ source: sourceName, target: targetName, value });
    }
  }
}

function regionRadarProfileOption(profile: ProvinceProfile): EChartsOption {
  return {
    tooltip: { backgroundColor: chartTheme.tooltipBackground, borderColor: chartTheme.tooltipBorder, textStyle: { color: chartTheme.textGold } },
    radar: {
      radius: '68%',
      center: ['50%', '52%'],
      indicator: ['合院性', '木构性', '山地适应性', '围合性', '街巷性', '临水性'].map((name) => ({ name, max: 100 })),
      axisName: { color: '#f4e7c5', fontSize: 12 },
      axisLine: { lineStyle: { color: 'rgba(116,242,214,0.28)' } },
      splitLine: { lineStyle: { color: 'rgba(116,242,214,0.2)' } },
      splitArea: { areaStyle: { color: ['rgba(35,214,199,0.05)', 'rgba(216,168,78,0.04)'] } },
    },
    series: [
      {
        type: 'radar',
        data: [{ value: profile.radar, name: profile.province }],
        areaStyle: { color: 'rgba(35,214,199,0.22)' },
        lineStyle: { color: '#31d6c7', width: 2 },
        itemStyle: { color: '#f6c873' },
      },
    ],
  };
}

function RegionPage() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.7fr)_minmax(0,0.9fr)]">
      <RegionList />
      <div className="grid min-w-0 grid-cols-1 gap-5">
        <ChartCard
          title="地域特征矩阵"
          subtitle="民居类型、屋顶、材料、布局在各区域中的有效样本"
          option={dimensionStackOption()}
        />
        <ChartCard title="地域影响民居形态的路径" subtitle="用雷达画像观察主要民居类型的样本规模" option={typeRadarOption()} />
      </div>
      <ProvincePortrait />
    </div>
  );
}

type EnvironmentFilters = {
  terrain: string;
  nearWater: string;
  backed: string;
  material: string;
  layout: string;
};

const envUnset = '全部';
const terrainOrder = ['山地', '丘陵', '平原', '水网地区', '高原盆地', '未明确'];
const materialGroups = ['木构', '砖木', '土木', '夯土', '石构', '其他 / 未明确'];

function EnvironmentPageV2() {
  const [filters, setFilters] = useState<EnvironmentFilters>({
    terrain: envUnset,
    nearWater: envUnset,
    backed: envUnset,
    material: envUnset,
    layout: envUnset,
  });
  const rows = getFilteredEnvironmentRows(filters);
  const caseItem = getEnvironmentCase();

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-12 2xl:gap-4">
      <section className="min-w-0 xl:col-span-3">
        <div className="flex h-full min-w-0 flex-col justify-center">
          <p className="text-sm font-semibold text-jade/90">第三屏</p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-normal text-gold lg:text-4xl">第三屏：因境释居</h2>
          <p className="mt-2 text-base leading-snug text-teal-50/78 lg:text-lg">山水地势如何塑造传统民居的空间形态</p>
        </div>
      </section>

      <section className="min-w-0 xl:col-span-9">
        <EnvironmentFilterBar filters={filters} onChange={setFilters} />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <EnvironmentOverviewPanel rows={rows} />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-6">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Route className="h-5 w-5 text-jade" />} title="环境—建筑关联网络图" subtitle="地形 → 环境条件 → 材料 → 布局 → 屋顶的高频关联" />
          <EnvironmentNetwork rows={rows} />
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <ConstructionLogicPanel />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-8">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Layers3 className="h-5 w-5 text-jade" />} title="环境组合统计" subtitle="不同地形下主要材料选择分布" />
          <div className="h-[280px] min-w-0 2xl:h-[320px]">
            <ResponsiveChart option={environmentMaterialStackOption(rows)} />
          </div>
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-4">
        <EnvironmentCaseCard item={caseItem} />
      </section>

      <section className="min-w-0 xl:col-span-12">
        <PanelFrame className="overflow-hidden p-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded border border-gold/35 bg-gold/10 font-display text-gold">境</span>
            <p className="min-w-0 font-display text-xl tracking-normal text-gold">传统民居的形制，是自然环境与人居智慧协商后的结果。</p>
          </div>
        </PanelFrame>
      </section>
    </div>
  );
}

function EnvironmentFilterBar({ filters, onChange }: { filters: EnvironmentFilters; onChange: (filters: EnvironmentFilters) => void }) {
  const controls = [
    { key: 'terrain', label: '地形类型', options: [envUnset, ...getEnvOptions('terrain_type')] },
    { key: 'nearWater', label: '近水', options: [envUnset, '是', '否', '未明确'] },
    { key: 'backed', label: '背山', options: [envUnset, '是', '否', '未明确'] },
    { key: 'material', label: '材料', options: [envUnset, ...getEnvOptions('main_material')] },
    { key: 'layout', label: '布局', options: [envUnset, ...getEnvOptions('layout_type')] },
  ] as const;

  return (
    <PanelFrame className="p-3">
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {controls.map((control) => (
          <label key={control.key} className="flex min-w-0 items-center gap-3 rounded-md border border-jade/20 bg-white/[0.035] px-3 py-2">
            <Filter className="h-4 w-4 shrink-0 text-jade" />
            <span className="shrink-0 font-display text-base text-gold">{control.label}</span>
            <select
              value={filters[control.key]}
              onChange={(event) => onChange({ ...filters, [control.key]: event.target.value })}
              className="min-w-0 flex-1 rounded border border-jade/25 bg-ink/80 px-2 py-1 text-sm text-teal-50 outline-none"
            >
              {control.options.slice(0, 10).map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </PanelFrame>
  );
}

function EnvironmentOverviewPanel({ rows }: { rows: typeof environmentRows }) {
  const combos = getEnvironmentCombos(rows);
  const max = Math.max(1, ...combos.map((item) => item.value));
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<Activity className="h-5 w-5 text-jade" />} title="环境关系概览" subtitle="地形分布与环境组合 Top5" />
      <div className="h-[210px] min-w-0">
        <ResponsiveChart option={environmentTerrainDonutOption(rows)} />
      </div>
      <div className="mt-2 space-y-2">
        {combos.map((item) => (
          <article key={item.name} className="rounded-md border border-jade/15 bg-white/[0.035] p-2">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="truncate font-display text-sm text-teal-50">{item.name}</span>
              <span className="shrink-0 text-sm text-gold">{item.value.toLocaleString()}</span>
            </div>
            <div className="mt-1 text-[11px] text-gold/85">{item.percent.toFixed(2)}%</div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-white/10">
              <div className={chartTheme.regionProgress} style={{ width: `${Math.max(6, (item.value / max) * 100)}%` }} />
            </div>
          </article>
        ))}
      </div>
    </PanelFrame>
  );
}

function EnvironmentNetwork({ rows }: { rows: typeof environmentRows }) {
  const paths = getEnvironmentMainPaths(rows);
  const max = Math.max(1, ...paths.map((path) => path.count));
  const colors = ['#31d6c7', '#f6c873', '#75c77e', '#58a6e7', '#a66ae8', '#e87542'];
  return (
    <div className="relative mt-3 h-[420px] min-w-0 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.12),transparent_64%)] p-3 2xl:h-[470px]">
      <div className="map-grid absolute inset-0 opacity-45" />
      <div className="relative z-10 grid h-full min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-2">
        <div className="grid min-w-0 grid-cols-[1.05fr_0.9fr_0.9fr_0.9fr_0.9fr_auto] gap-2 border-b border-gold/20 pb-2 text-center font-display text-sm text-gold">
          <span>环境组合</span>
          <span>材料</span>
          <span>布局</span>
          <span>屋顶</span>
          <span>民居类型</span>
          <span>强度</span>
        </div>
        <div className="min-h-0 min-w-0 space-y-2 overflow-hidden">
          {paths.map((path, index) => {
            const color = colors[index % colors.length];
            const width = Math.max(10, (path.count / max) * 100);
            return (
              <article
                key={`${path.terrain}-${path.environment}-${path.material}-${path.layout}-${path.roof}-${index}`}
                className="relative min-w-0 overflow-hidden rounded-md border border-jade/18 bg-white/[0.035] px-3 py-2 shadow-[0_0_18px_rgba(35,214,199,0.08)]"
                title={`${path.terrain} / ${path.environment} → ${path.material} → ${path.layout} → ${path.roof} → ${path.residenceType}\n样本数：${path.count}\n占比：${path.percent.toFixed(2)}%`}
              >
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 opacity-20"
                  style={{ width: `${width}%`, background: `linear-gradient(90deg, ${color}, transparent)` }}
                />
                <div className="relative z-10 grid min-w-0 grid-cols-[1.05fr_0.9fr_0.9fr_0.9fr_0.9fr_auto] items-center gap-2">
                  <PathCell primary={path.terrain} secondary={path.environment} color={color} />
                  <PathCell primary={path.material} />
                  <PathCell primary={path.layout} />
                  <PathCell primary={path.roof} />
                  <PathCell primary={path.residenceType} />
                  <div className="min-w-[70px] text-right">
                    <div className="font-display text-lg leading-none text-gold">{path.count.toLocaleString()}</div>
                    <div className="mt-1 text-[11px] text-teal-100/62">{path.percent.toFixed(2)}%</div>
                  </div>
                </div>
                <div className="relative z-10 mt-2 h-1.5 overflow-hidden rounded bg-white/10">
                  <div className="h-full rounded" style={{ width: `${width}%`, background: `linear-gradient(90deg, ${color}, #f6c873)` }} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PathCell({ primary, secondary, color }: { primary: string; secondary?: string; color?: string }) {
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-center gap-2">
        {color ? <span className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_10px_currentColor]" style={{ color, backgroundColor: color }} /> : null}
        <span className="truncate font-display text-sm text-teal-50 2xl:text-base">{primary}</span>
      </div>
      {secondary ? <div className="mt-0.5 truncate text-[11px] text-gold/82">{secondary}</div> : null}
    </div>
  );
}

function ConstructionLogicPanel() {
  const cards = [
    ['01', '山地聚落常依山就势', '山地地形起伏大，空间受限，聚落多顺应山势展开，形成层叠错落、依山而建的格局。'],
    ['02', '近水村落更易形成街巷式或带状布局', '临水而居便于取水、交通与贸易，空间往往沿水系展开，形成街巷式或带状肌理。'],
    ['03', '材料选择受地材影响显著', '木材丰富地区木构更常见，石材多见于山地，夯土常见于黄土与平原地区。'],
    ['04', '平原地区更容易出现合院式院落', '平坦开阔、地基稳定，利于形成规整院落，合院式空间更容易发展。'],
  ];
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<Sparkles className="h-5 w-5 text-jade" />} title="营造逻辑解释" subtitle="环境条件到民居形态的机制归纳" />
      <div className="mt-3 space-y-2">
        {cards.map(([num, title, desc], index) => (
          <article key={title} className={`rounded-md border bg-white/[0.035] p-3 ${index % 2 ? 'border-jade/20' : 'border-gold/25'}`}>
            <div className="flex min-w-0 gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded bg-gold/20 font-display text-gold">{num}</span>
              <div className="min-w-0">
                <h3 className="font-display text-base text-gold">{title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-teal-50/72">{desc}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </PanelFrame>
  );
}

function EnvironmentCaseCard({ item }: { item: ReturnType<typeof getEnvironmentCase> }) {
  return (
    <PanelFrame className="h-full overflow-hidden p-3">
      <PanelTitle icon={<BookOpen className="h-5 w-5 text-jade" />} title="典型案例" subtitle="高置信图文样本的环境—形态切片" />
      <div className="mt-3 grid min-w-0 grid-cols-[128px_minmax(0,1fr)] gap-3">
        <div className="grid h-24 min-w-0 place-items-center overflow-hidden rounded border border-gold/25 bg-jade/10">
          {item.image_url ? <img src={item.image_url} alt={item.village_name} className="h-full w-full object-cover" /> : <BuildingSketch />}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-display text-2xl text-gold">{item.village_name}</h3>
          <p className="mt-1 truncate text-xs text-teal-100/65">{item.province} / {item.city || item.county} / {item.county}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[item.residence_type, item.main_material, item.layout_type, item.roof_type].filter(Boolean).slice(0, 4).map((tag) => (
              <span key={tag} className="rounded border border-jade/20 bg-jade/10 px-2 py-0.5 text-[11px] text-teal-50">{tag}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-teal-50/75">{item.raw_description || '该样本暂无环境描述，作为结构字段完整的典型案例展示。'}</p>
      <div className="mt-3 rounded border border-gold/15 bg-white/[0.03] px-3 py-2 text-xs text-teal-100/70">
        来源：{item.source_url ? new URL(item.source_url).hostname : '传统村落名录与特征清洗'}
      </div>
    </PanelFrame>
  );
}

function BuildingSketch({ small = false }: { small?: boolean }) {
  return (
    <svg className={small ? 'h-10 w-16 opacity-70' : 'h-20 w-28 opacity-70'} viewBox="0 0 140 90" aria-hidden="true">
      <path d="M8 70 H132 M22 70 V42 H118 V70 M34 42 L70 20 L106 42 M44 70 V52 H60 V70 M82 70 V52 H98 V70" fill="none" stroke="#f6c873" strokeWidth="2" />
      <path d="M28 42 Q70 12 112 42 M38 36 Q70 23 102 36" fill="none" stroke="#31d6c7" strokeWidth="1.4" />
    </svg>
  );
}

type EnvRow = (typeof environmentRows)[number];

function getEnvOptions(key: keyof EnvRow) {
  return Array.from(new Set(environmentRows.map((row) => String(row[key] || '未明确')))).sort();
}

function getFilteredEnvironmentRows(filters: EnvironmentFilters): EnvRow[] {
  return environmentRows.filter((row) => {
    if (filters.terrain !== envUnset && row.terrain_type !== filters.terrain) return false;
    if (filters.nearWater !== envUnset && row.near_water !== filters.nearWater) return false;
    if (filters.backed !== envUnset && row.backed_by_mountain !== filters.backed) return false;
    if (filters.material !== envUnset && row.main_material !== filters.material) return false;
    if (filters.layout !== envUnset && row.layout_type !== filters.layout) return false;
    return true;
  });
}

function getEnvironmentCase() {
  return (
    featuredCases.find((item) =>
      item.raw_description &&
      item.residence_type !== '未明确' &&
      item.main_material !== '未明确' &&
      item.layout_type !== '未明确'
    ) ?? featuredCases.find((item) => item.raw_description) ?? featuredCases[0]
  );
}

function environmentTerrainDonutOption(rows: EnvRow[]): EChartsOption {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = row.terrain_type || '未明确';
    totals.set(key, (totals.get(key) ?? 0) + row.count);
  }
  return {
    tooltip: { trigger: 'item', backgroundColor: chartTheme.tooltipBackground, borderColor: chartTheme.tooltipBorder, textStyle: { color: chartTheme.textGold } },
    legend: { show: false },
    color: ['#31d6c7', '#f6c873', '#75c77e', '#58a6e7', '#a66ae8', '#6b7280'],
    series: [
      {
        type: 'pie',
        radius: ['48%', '72%'],
        center: ['50%', '52%'],
        data: [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value })),
        label: { color: '#f8dfaa', fontSize: 11, formatter: '{b}\n{d}%' },
        labelLine: { length: 8, length2: 8, lineStyle: { color: 'rgba(246,200,115,0.55)' } },
      },
    ],
  };
}

function getEnvironmentCombos(rows: EnvRow[]) {
  const total = rows.reduce((sum, row) => sum + row.count, 0) || 1;
  const comboDefs = [
    { name: '近水且背山', test: (row: EnvRow) => row.near_water === '是' && row.backed_by_mountain === '是' },
    { name: '近水不背山', test: (row: EnvRow) => row.near_water === '是' && row.backed_by_mountain !== '是' },
    { name: '背山不近水', test: (row: EnvRow) => row.near_water !== '是' && row.backed_by_mountain === '是' },
    { name: '平原开阔', test: (row: EnvRow) => row.terrain_type === '平原' },
    { name: '山地依势', test: (row: EnvRow) => row.terrain_type === '山地' },
  ];
  return comboDefs.map((combo) => {
    const value = rows.filter(combo.test).reduce((sum, row) => sum + row.count, 0);
    return { name: combo.name, value, percent: (value / total) * 100 };
  }).sort((a, b) => b.value - a.value).slice(0, 5);
}

function environmentMaterialStackOption(rows: EnvRow[]): EChartsOption {
  const terrains = terrainOrder.filter((name) => name !== '未明确');
  const normalizeMaterial = (value: string) => {
    if (materialGroups.includes(value)) return value;
    if (value === '未明确') return '其他 / 未明确';
    return '其他 / 未明确';
  };
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: chartTheme.tooltipBackground,
      borderColor: chartTheme.tooltipBorder,
      textStyle: { color: chartTheme.textGold },
    },
    legend: { top: 0, textStyle: { color: '#dffdf5', fontSize: 11 } },
    grid: { top: 42, right: 18, bottom: 28, left: 42, containLabel: true },
    color: ['#31d6c7', '#f6c873', '#e87542', '#58a6e7', '#75c77e', '#6b7280'],
    xAxis: { type: 'category', data: terrains, axisLabel: { color: '#dffdf5' }, axisLine: { lineStyle: { color: 'rgba(116,242,214,0.25)' } }, axisTick: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: 'rgba(216,239,233,0.62)' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } } },
    series: materialGroups.map((material) => ({
      name: material,
      type: 'bar' as const,
      stack: 'material',
      barWidth: '46%',
      emphasis: { focus: 'series' as const },
      data: terrains.map((terrain) =>
        rows
          .filter((row) => row.terrain_type === terrain && normalizeMaterial(row.main_material) === material)
          .reduce((sum, row) => sum + row.count, 0),
      ),
    })),
  };
}

function getEnvironmentMainPaths(rows: EnvRow[]) {
  const total = rows.reduce((sum, row) => sum + row.count, 0) || 1;
  const scorePath = (row: EnvRow) => {
    const values = [row.terrain_type, row.near_water, row.backed_by_mountain, row.main_material, row.layout_type, row.roof_type, row.residence_type];
    const knownCount = values.filter((value) => value && value !== '未明确').length;
    const unknownPenalty = knownCount < 4 ? 0.12 : 1;
    return row.count * (knownCount / values.length) * unknownPenalty;
  };
  const environmentLabel = (row: EnvRow) => {
    if (row.near_water === '是' && row.backed_by_mountain === '是') return '近水且背山';
    if (row.near_water === '是') return '近水';
    if (row.backed_by_mountain === '是') return '背山';
    if (row.near_water === '否' && row.backed_by_mountain === '否') return '开阔基址';
    return '环境未明确';
  };
  const normalize = (value: string) => value || '未明确';
  const meaningfulRows = rows.filter((row) => {
    const values = [row.terrain_type, row.near_water, row.backed_by_mountain, row.main_material, row.layout_type, row.roof_type, row.residence_type];
    return values.filter((value) => value && value !== '未明确').length >= 4;
  });
  const sourceRows = (meaningfulRows.length >= 4 ? meaningfulRows : rows)
    .filter((row) => row.count > 0)
    .sort((a, b) => scorePath(b) - scorePath(a));
  const selected: EnvRow[] = [];
  const usedKeys = new Set<string>();

  for (const row of sourceRows) {
    const key = [row.terrain_type, environmentLabel(row), row.main_material, row.layout_type, row.roof_type].join('|');
    if (usedKeys.has(key)) continue;
    usedKeys.add(key);
    selected.push(row);
    if (selected.length >= 6) break;
  }

  return selected.map((row) => ({
    terrain: normalize(row.terrain_type),
    environment: environmentLabel(row),
    material: normalize(row.main_material),
    layout: normalize(row.layout_type),
    roof: normalize(row.roof_type),
    residenceType: normalize(row.residence_type),
    count: row.count,
    percent: (row.count / total) * 100,
  }));
}

function getEnvironmentNetwork(rows: EnvRow[]) {
  type EnvNode = { name: string; value: number; x: number; y: number };
  const total = rows.reduce((sum, row) => sum + row.count, 0) || 1;
  const sumBy = (key: keyof EnvRow, allowed?: string[]) => {
    const totals = new Map<string, number>();
    for (const row of rows) {
      const value = String(row[key] || '未明确');
      if (allowed && !allowed.includes(value)) continue;
      totals.set(value, (totals.get(value) ?? 0) + row.count);
    }
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }));
  };
  const columns = [
    { title: '地形', nodes: sumBy('terrain_type', terrainOrder), x: 8 },
    { title: '环境条件', nodes: [{ name: '近水', value: rows.filter((row) => row.near_water === '是').reduce((s, r) => s + r.count, 0) }, { name: '背山', value: rows.filter((row) => row.backed_by_mountain === '是').reduce((s, r) => s + r.count, 0) }, { name: '未明确', value: rows.filter((row) => row.near_water === '未明确' || row.backed_by_mountain === '未明确').reduce((s, r) => s + r.count, 0) }], x: 30 },
    { title: '材料', nodes: sumBy('main_material'), x: 52 },
    { title: '布局', nodes: sumBy('layout_type'), x: 74 },
    { title: '屋顶', nodes: sumBy('roof_type'), x: 92 },
  ];
  const nodes: EnvNode[] = columns.flatMap((column) =>
    column.nodes.map((node, index) => ({ ...node, x: column.x, y: 18 + index * (64 / Math.max(1, column.nodes.length - 1)) })),
  );
  const links: Array<{ source: string; target: string; value: number }> = [];
  const addLinks = (sourceKey: keyof EnvRow | 'environment', targets: Array<{ name: string; value: number }>, targetKey: keyof EnvRow, sources?: Array<{ name: string; value: number }>) => {
    const sourceItems = sources ?? [];
    for (const source of sourceItems) {
      for (const target of targets.slice(0, 5)) {
        const value = rows
          .filter((row) => (sourceKey === 'environment' ? (source.name === '近水' ? row.near_water === '是' : source.name === '背山' ? row.backed_by_mountain === '是' : row.near_water === '未明确' || row.backed_by_mountain === '未明确') : String(row[sourceKey]) === source.name) && String(row[targetKey]) === target.name)
          .reduce((sum, row) => sum + row.count, 0);
        if (value > 0) links.push({ source: source.name, target: target.name, value });
      }
    }
  };
  addLinks('terrain_type', columns[1].nodes, 'terrain_type', columns[0].nodes);
  addLinks('environment', columns[2].nodes, 'main_material', columns[1].nodes);
  addLinks('main_material', columns[3].nodes, 'layout_type', columns[2].nodes);
  addLinks('layout_type', columns[4].nodes, 'roof_type', columns[3].nodes);
  const topLinks = links.sort((a, b) => b.value - a.value).slice(0, 40);
  return { columns, nodes, links: topLinks, total, max: Math.max(1, ...topLinks.map((link) => link.value)) };
}

function EnvironmentPage() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)_minmax(0,0.9fr)]">
      <ChartCard title="环境关系概览" subtitle="可判定样本中的主要地形类型" option={environmentPieOption()} />
      <ChartCard
        className="xl:col-span-1"
        title="环境-建筑关联网络"
        subtitle="地形、材料、屋顶和布局之间的高频组合"
        option={environmentSankeyOption()}
      />
      <InsightPanel />
      <ChartCard
        className="xl:col-span-2"
        title="环境组合统计"
        subtitle="不同地形下的材料选择分布"
        option={materialOption()}
      />
      <CaseHighlight />
    </div>
  );
}

type LineageSystem = {
  id: string;
  name: string;
  color: string;
  region: string;
  environment: string;
  material: string;
  structure: string;
  type: string;
  count: number;
  keywords: string[];
  logic: string;
};

type LineageFilters = {
  systemId: string;
  viewMode: 'all' | 'focus';
};

const lineageSystems: LineageSystem[] = [
  { id: '01', name: '北方合院谱系', color: '#f6c873', region: '北方平原', environment: '平原 / 寒冷干燥', material: '砖木 / 土木', structure: '合院式 / 轴线布局', type: '四合院 / 大宅院', count: 1567, keywords: ['四合院', '合院式', '砖木', '硬山顶', '平原', '轴线秩序'], logic: '保温防寒 / 礼制秩序' },
  { id: '02', name: '江南水乡谱系', color: '#31d6c7', region: '江南水乡', environment: '水网 / 湿润', material: '砖木 / 木构', structure: '街巷式 / 天井院', type: '江南民居 / 天井院', count: 1523, keywords: ['临水', '街巷式', '小青瓦坡顶', '砖木', '天井', '粉墙黛瓦'], logic: '通风防潮 / 临水而居' },
  { id: '03', name: '西南山地谱系', color: '#75c77e', region: '西南山地', environment: '山地 / 近水背山', material: '木构 / 木石混合', structure: '依山就势 / 架空', type: '吊脚楼 / 干栏式', count: 1314, keywords: ['山地', '依山就势', '吊脚楼', '木构', '干栏式', '近水背山'], logic: '防潮通风 / 避让地形' },
  { id: '04', name: '闽粤围合谱系', color: '#a66ae8', region: '闽粤丘陵', environment: '丘陵 / 宗族聚居', material: '夯土 / 砖木 / 石构', structure: '围合式 / 多进院落', type: '土楼 / 围屋', count: 1271, keywords: ['土楼', '围屋', '围合式', '夯土', '防御性空间', '宗族聚居'], logic: '防御聚居 / 宗族凝聚' },
  { id: '05', name: '黄土窑居谱系', color: '#e87542', region: '黄土高原', environment: '沟壑 / 黄土厚层', material: '夯土 / 土木', structure: '靠崖 / 地坑', type: '窑洞 / 地坑院', count: 1240, keywords: ['窑洞', '夯土', '平顶', '靠崖', '地坑院', '冬暖夏凉'], logic: '冬暖夏凉 / 就地取土' },
  { id: '06', name: '青藏 / 西北石构谱系', color: '#58a6e7', region: '青藏西北', environment: '高寒 / 干旱', material: '石构 / 土木', structure: '厚墙 / 平顶', type: '石屋 / 碉房', count: 1240, keywords: ['石构', '平顶', '厚墙', '高寒', '干旱', '防风保暖'], logic: '防风保暖 / 高寒适应' },
];

function LineagePageV2() {
  const [filters, setFilters] = useState<LineageFilters>({ systemId: 'all', viewMode: 'all' });
  const selectedSystem = filters.systemId === 'all' ? null : lineageSystems.find((item) => item.id === filters.systemId) ?? null;
  const visibleSystems = filters.viewMode === 'focus' && selectedSystem ? [selectedSystem] : lineageSystems;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-12 2xl:gap-4">
      <section className="min-w-0 xl:col-span-3">
        <div className="flex h-full min-w-0 flex-col justify-center">
          <p className="text-sm font-semibold text-jade/90">第四屏</p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-normal text-gold lg:text-4xl">第四屏：地域成章</h2>
          <p className="mt-2 text-base leading-snug text-teal-50/78 lg:text-lg">从数据关系到中国传统民居地域营造谱系</p>
        </div>
      </section>

      <section className="min-w-0 xl:col-span-9">
        <LineageSummaryStripV2 filters={filters} onChange={setFilters} selectedSystem={selectedSystem} visibleSystems={visibleSystems} />
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Activity className="h-5 w-5 text-jade" />} title="各谱系样本占比" subtitle="展示型谱系归类估算" />
          <div className="h-[210px] min-w-0">
            <ResponsiveChart option={lineageShareOption(visibleSystems, selectedSystem?.id)} />
          </div>
          <div className="h-[150px] min-w-0 2xl:h-[170px]">
            <ResponsiveChart option={lineageTrendOption(visibleSystems, selectedSystem?.id)} />
          </div>
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-6">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Route className="h-5 w-5 text-jade" />} title="中国传统民居地域营造谱系图" subtitle="区域 → 环境 → 材料 → 结构 / 布局 → 民居类型" />
          <LineageFlowChart systems={visibleSystems} selectedId={selectedSystem?.id} />
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <PanelFrame className="h-full p-3">
          <PanelTitle icon={<Radar className="h-5 w-5 text-jade" />} title="环境因子影响强度" subtitle="综合解释权重" />
          <div className="h-[190px] min-w-0 2xl:h-[210px]">
            <ResponsiveChart option={factorImpactOption()} />
          </div>
          <LineageNarrative />
        </PanelFrame>
      </section>

      <section className="min-w-0 xl:col-span-12">
        <LineageSystemCards systems={visibleSystems} selectedId={selectedSystem?.id} />
      </section>

      <section className="min-w-0 xl:col-span-12">
        <PanelFrame className="overflow-hidden p-3">
          <div className="flex min-w-0 items-center justify-center gap-3">
            <span className="h-px w-28 bg-gradient-to-r from-transparent to-gold/60" />
            <p className="font-display text-2xl tracking-normal text-gold">让数据讲述传统，让空间传承文脉。</p>
            <span className="h-px w-28 bg-gradient-to-l from-transparent to-gold/60" />
          </div>
        </PanelFrame>
      </section>
    </div>
  );
}

function LineageSummaryStrip() {
  const total = lineageSystems.reduce((sum, item) => sum + item.count, 0);
  const cards = [
    ['谱系数量', '6', '地域营造系统'],
    ['归类样本', total.toLocaleString(), '展示型谱系估算'],
    ['核心变量', '5', '环境 / 材料 / 布局'],
    ['叙事主线', '地域经验', '从分布到谱系'],
  ];
  return (
    <div className="grid min-w-0 grid-cols-2 gap-2 2xl:grid-cols-4">
      {cards.map(([label, value, desc]) => (
        <article key={label} className="panel-frame min-w-0 rounded-md bg-ink/62 p-3">
          <div className="text-xs text-teal-100/62">{label}</div>
          <div className="mt-1 truncate font-display text-3xl font-semibold leading-tight text-gold">{value}</div>
          <div className="mt-1 truncate text-xs text-teal-100/68">{desc}</div>
        </article>
      ))}
    </div>
  );
}

function LineageSummaryStripV2({
  filters,
  onChange,
  selectedSystem,
  visibleSystems,
}: {
  filters: LineageFilters;
  onChange: (next: LineageFilters) => void;
  selectedSystem: LineageSystem | null;
  visibleSystems: LineageSystem[];
}) {
  const visibleTotal = visibleSystems.reduce((sum, item) => sum + item.count, 0);
  const allTotal = lineageSystems.reduce((sum, item) => sum + item.count, 0);
  const activeKeywords = selectedSystem?.keywords ?? ['地域', '环境', '材料', '布局', '民居类型'];
  const metrics = [
    ['谱系范围', filters.viewMode === 'focus' && selectedSystem ? '1' : String(visibleSystems.length), selectedSystem?.name ?? '全部地域谱系'],
    ['展示样本', visibleTotal.toLocaleString(), allTotal ? `${((visibleTotal / allTotal) * 100).toFixed(1)}%` : '0.0%'],
    ['核心链路', '5', '区域 / 环境 / 材料 / 布局 / 类型'],
    ['筛选状态', filters.viewMode === 'focus' ? '聚焦' : '全览', selectedSystem ? selectedSystem.region : '六大谱系对比'],
  ];

  const updateFilters = (patch: Partial<LineageFilters>) => {
    const next = { ...filters, ...patch };
    if (next.systemId === 'all') {
      next.viewMode = 'all';
    }
    onChange(next);
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.7fr)]">
      <PanelFrame className="min-w-0 p-3">
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
          <label className="flex min-w-0 items-center gap-2 rounded-md border border-jade/20 bg-ink/70 px-3 py-2">
            <Filter className="h-4 w-4 shrink-0 text-jade" />
            <span className="shrink-0 font-display text-sm text-gold">谱系</span>
            <select
              value={filters.systemId}
              onChange={(event) => updateFilters({ systemId: event.target.value })}
              className="min-w-0 flex-1 rounded border border-jade/25 bg-ink/80 px-2 py-1 text-sm text-teal-50 outline-none [&>option]:bg-ink [&>option]:text-teal-50"
            >
              <option value="all">全部谱系</option>
              {lineageSystems.map((system) => (
                <option key={system.id} value={system.id}>{system.name}</option>
              ))}
            </select>
          </label>
          <div className="grid min-w-0 grid-cols-2 gap-2">
            {[
              ['all', '全览'],
              ['focus', '聚焦'],
            ].map(([value, label]) => {
              const disabled = value === 'focus' && !selectedSystem;
              const active = filters.viewMode === value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={disabled}
                  onClick={() => updateFilters({ viewMode: value as LineageFilters['viewMode'] })}
                  className={`min-w-0 rounded-md border px-3 py-2 text-sm transition ${
                    active
                      ? 'border-jade bg-jade/15 text-gold shadow-[0_0_18px_rgba(35,214,199,0.14)]'
                      : 'border-gold/20 bg-white/[0.025] text-teal-50/72 hover:border-jade/50'
                  } ${disabled ? 'cursor-not-allowed opacity-45' : ''}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex min-w-0 flex-wrap gap-2">
          {activeKeywords.slice(0, 6).map((keyword) => (
            <span key={keyword} className="rounded border border-jade/22 bg-jade/10 px-2 py-1 text-xs text-teal-50/82">
              {keyword}
            </span>
          ))}
        </div>
      </PanelFrame>

      <div className="grid min-w-0 grid-cols-2 gap-2 2xl:grid-cols-4">
        {metrics.map(([label, value, desc]) => (
          <article key={label} className="panel-frame min-w-0 rounded-md bg-ink/62 p-3">
            <div className="text-xs text-teal-100/62">{label}</div>
            <div className="mt-1 truncate font-display text-3xl font-semibold leading-tight text-gold">{value}</div>
            <div className="mt-1 truncate text-xs text-teal-100/68">{desc}</div>
          </article>
        ))}
      </div>
    </div>
  );
}

function LineageFlowChart({ systems = lineageSystems, selectedId }: { systems?: LineageSystem[]; selectedId?: string }) {
  const columns = ['区域', '环境', '材料', '结构 / 布局', '民居类型'];
  const keyMap: Array<keyof LineageSystem> = ['region', 'environment', 'material', 'structure', 'type'];
  return (
    <div className="relative mt-3 h-[430px] min-w-0 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.12),transparent_64%)] 2xl:h-[470px]">
      <div className="map-grid absolute inset-0 opacity-60" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {systems.flatMap((system, row) =>
          [0, 1, 2, 3].map((step) => {
            const y = systems.length === 1 ? 50 : 17 + row * 12.5;
            const x1 = 9 + step * 22;
            const x2 = 9 + (step + 1) * 22;
            const isDimmed = Boolean(selectedId && system.id !== selectedId);
            return (
              <path
                key={`${system.id}-${step}`}
                d={`M ${x1 + 5} ${y} C ${x1 + 13} ${y}, ${x2 - 13} ${y}, ${x2 - 5} ${y}`}
                fill="none"
                stroke={system.color}
                strokeWidth={1.2 + (system.count / 1600) * 1.2}
                strokeOpacity={isDimmed ? '0.16' : '0.54'}
              />
            );
          }),
        )}
      </svg>
      <div className="absolute inset-0 grid grid-cols-5 gap-3 px-3 py-3">
        {columns.map((column, col) => (
          <div key={column} className="flex min-w-0 flex-col">
            <div className="mb-2 border-b border-gold/25 pb-1 text-center font-display text-base text-gold">{column}</div>
            <div className="flex min-w-0 flex-1 flex-col justify-around gap-1.5">
              {systems.map((system) => {
                const isDimmed = Boolean(selectedId && system.id !== selectedId);
                return (
                <div key={`${system.id}-${column}`} className="relative min-w-0 rounded-md border px-2 py-1.5 text-center shadow-[0_0_18px_rgba(35,214,199,0.08)]" style={{ borderColor: `${system.color}66`, backgroundColor: `${system.color}14`, opacity: isDimmed ? 0.42 : 1 }}>
                  <div className="truncate font-display text-xs text-teal-50 2xl:text-sm">{String(system[keyMap[col]])}</div>
                  {col === 0 ? <span className="absolute left-1 top-1 text-[10px]" style={{ color: system.color }}>{system.id}</span> : null}
                  <title>{`${system.name}\n${system.region} → ${system.environment} → ${system.material} → ${system.structure} → ${system.type}\n样本数量：${system.count}`}</title>
                </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineageNarrative() {
  const tags = ['天人合一', '因材制宜', '礼制秩序', '地域经验'];
  return (
    <div className="mt-3 rounded-md border border-gold/20 bg-white/[0.035] p-3">
      <h3 className="font-display text-xl text-gold">地域叙事</h3>
      <p className="mt-2 text-xs leading-relaxed text-teal-50/72">
        中国传统民居并非孤立存在的建筑单体，而是地域自然环境、材料资源、生产方式与文化观念共同作用的结果。
      </p>
      <p className="mt-2 text-xs leading-relaxed text-teal-50/72">
        不同地域逐步演化出各具特征的营造智慧与空间范式，构成丰富多样且内在有序的民居地域谱系。
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {tags.map((tag) => <span key={tag} className="rounded border border-jade/20 bg-jade/10 px-2 py-1 text-center text-xs text-teal-50">{tag}</span>)}
      </div>
    </div>
  );
}

function LineageSystemCards({ systems = lineageSystems, selectedId }: { systems?: LineageSystem[]; selectedId?: string }) {
  const orderedSystems = selectedId
    ? [...systems].sort((left, right) => (left.id === selectedId ? -1 : right.id === selectedId ? 1 : 0))
    : systems;
  return (
    <section className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-6">
      {orderedSystems.map((system) => {
        const active = system.id === selectedId;
        return (
        <article key={system.id} className={`panel-frame min-w-0 overflow-hidden rounded-lg p-3 ${active ? 'ring-1 ring-gold/70' : ''}`} style={{ background: `linear-gradient(135deg, ${system.color}18, transparent 42%), rgba(3,27,31,0.76)` }}>
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-display text-3xl" style={{ color: system.color }}>{system.id}</span>
            <h3 className="truncate font-display text-lg font-semibold text-teal-50">{system.name}</h3>
          </div>
          <LineageSketch id={system.id} color={system.color} />
          <dl className="mt-2 space-y-1 text-xs">
            <div className="flex gap-2"><dt className="shrink-0 text-teal-100/52">代表类型</dt><dd className="truncate text-gold">{system.type}</dd></div>
            <div className="flex gap-2"><dt className="shrink-0 text-teal-100/52">主要材料</dt><dd className="truncate text-gold">{system.material}</dd></div>
            <div className="flex gap-2"><dt className="shrink-0 text-teal-100/52">典型布局</dt><dd className="truncate text-gold">{system.structure}</dd></div>
            <div className="flex gap-2"><dt className="shrink-0 text-teal-100/52">适应逻辑</dt><dd className="truncate text-gold">{system.logic}</dd></div>
          </dl>
          <div className="mt-2 font-display text-xl text-gold">{system.count.toLocaleString()} <span className="text-xs text-teal-100/60">份</span></div>
        </article>
        );
      })}
    </section>
  );
}

function LineageSketch({ id, color }: { id: string; color: string }) {
  const accent = '#31d6c7';
  const common = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const sketch = (() => {
    switch (id) {
      case '01':
        return (
          <>
            <path {...common} d="M14 56 H166 M30 56 V38 H150 V56 M48 38 L90 18 L132 38 M57 56 V44 H76 V56 M104 56 V44 H123 V56" stroke={color} strokeWidth="2" />
            <path {...common} d="M37 38 H143 M46 32 H134 M66 56 V39 M90 56 V25 M114 56 V39" stroke={accent} strokeWidth="1.2" opacity="0.75" />
            <path {...common} d="M28 62 H152 M42 62 H72 M108 62 H138" stroke={color} strokeWidth="1.1" opacity="0.5" />
          </>
        );
      case '02':
        return (
          <>
            <path {...common} d="M18 57 H162 M36 52 Q55 61 74 52 T112 52 T150 52" stroke={accent} strokeWidth="1.5" opacity="0.8" />
            <path {...common} d="M34 50 V34 H142 V50 M47 34 L88 17 L129 34 M55 50 V40 H75 V50 M103 50 V40 H123 V50" stroke={color} strokeWidth="2" />
            <path {...common} d="M43 31 Q88 8 133 31 M50 28 Q88 18 126 28" stroke={accent} strokeWidth="1.2" opacity="0.85" />
            <path {...common} d="M24 60 C40 54 54 64 70 58 M96 59 C114 52 130 64 154 56" stroke={color} strokeWidth="1.1" opacity="0.45" />
          </>
        );
      case '03':
        return (
          <>
            <path {...common} d="M20 58 H160 M38 58 V28 H142 V58 M50 28 L90 12 L130 28 M52 58 V40 H72 V58 M108 58 V40 H128 V58" stroke={color} strokeWidth="2" />
            <path {...common} d="M44 58 V66 M62 58 V66 M90 58 V66 M118 58 V66 M136 58 V66" stroke={accent} strokeWidth="1.5" opacity="0.8" />
            <path {...common} d="M26 66 H154 M32 49 H148 M40 36 H140" stroke={color} strokeWidth="1.1" opacity="0.45" />
            <path {...common} d="M16 63 C34 50 54 64 76 53 C98 42 116 56 166 38" stroke={accent} strokeWidth="1.2" opacity="0.42" />
          </>
        );
      case '04':
        return (
          <>
            <path {...common} d="M42 55 C42 32 58 18 90 18 C122 18 138 32 138 55 C118 62 62 62 42 55 Z" stroke={color} strokeWidth="2" />
            <path {...common} d="M58 50 C58 36 69 30 90 30 C111 30 122 36 122 50 C107 54 73 54 58 50 Z" stroke={accent} strokeWidth="1.4" opacity="0.8" />
            <path {...common} d="M90 18 V30 M64 24 L72 34 M116 24 L108 34 M78 56 V45 H102 V56" stroke={color} strokeWidth="1.2" opacity="0.7" />
            <path {...common} d="M22 62 H158" stroke={color} strokeWidth="1.1" opacity="0.45" />
          </>
        );
      case '05':
        return (
          <>
            <path {...common} d="M20 57 H160 M30 57 C36 35 51 24 70 24 C89 24 104 35 110 57 M112 57 C118 38 131 28 148 28 C156 28 162 34 166 44" stroke={color} strokeWidth="2" />
            <path {...common} d="M49 57 V45 C49 34 58 30 70 30 C82 30 91 34 91 45 V57 M126 57 V47 C126 39 132 36 141 36 C150 36 156 39 156 47 V57" stroke={accent} strokeWidth="1.35" opacity="0.85" />
            <path {...common} d="M34 50 H104 M118 50 H163 M42 63 H98 M121 63 H160" stroke={color} strokeWidth="1.1" opacity="0.45" />
          </>
        );
      case '06':
        return (
          <>
            <path {...common} d="M42 58 V24 H76 V58 M78 58 V18 H120 V58 M122 58 V30 H146 V58 M30 58 H160" stroke={color} strokeWidth="2" />
            <path {...common} d="M42 24 L59 14 L76 24 M78 18 L99 8 L120 18 M122 30 L134 22 L146 30" stroke={accent} strokeWidth="1.4" opacity="0.85" />
            <path {...common} d="M51 34 H62 M91 30 H107 M130 41 H139 M52 47 H64 M91 44 H107 M131 51 H139" stroke={color} strokeWidth="1.1" opacity="0.7" />
            <path {...common} d="M35 64 H154 M70 58 V64 M120 58 V64" stroke={accent} strokeWidth="1.1" opacity="0.45" />
          </>
        );
      default:
        return (
          <>
            <path {...common} d="M10 55 H170 M28 55 V34 H152 V55 M42 34 L90 12 L138 34 M54 55 V42 H75 V55 M105 55 V42 H126 V55" stroke={color} strokeWidth="2" />
            <path {...common} d="M32 34 Q90 5 148 34 M48 29 Q90 18 132 29" stroke={accent} strokeWidth="1.2" />
          </>
        );
    }
  })();

  return (
    <svg className="mt-2 h-16 w-full opacity-80 drop-shadow-[0_0_10px_rgba(35,214,199,0.16)]" viewBox="0 0 180 70" aria-hidden="true">
      {sketch}
    </svg>
  );
}

function lineageShareOption(systems = lineageSystems, selectedId?: string): EChartsOption {
  return {
    tooltip: { trigger: 'item', backgroundColor: chartTheme.tooltipBackground, borderColor: chartTheme.tooltipBorder, textStyle: { color: chartTheme.textGold } },
    color: systems.map((item) => item.color),
    series: [{ type: 'pie', radius: ['46%', '70%'], center: ['50%', '54%'], selectedMode: 'single', selectedOffset: 8, data: systems.map((item) => ({ name: item.name, value: item.count, selected: item.id === selectedId })), label: { color: '#f8dfaa', fontSize: 10, formatter: '{b}\n{d}%' }, labelLine: { length: 8, length2: 8 } }],
  };
}

function lineageTrendOption(systems = lineageSystems, selectedId?: string): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    grid: { top: 8, right: 12, bottom: 22, left: 34, containLabel: true },
    xAxis: { type: 'category', data: systems.map((item) => item.id), axisLabel: { color: '#dffdf5' }, axisTick: { show: false } },
    yAxis: { type: 'value', axisLabel: { color: 'rgba(216,239,233,0.62)' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } } },
    series: [{ type: 'bar', data: systems.map((item) => ({ value: item.count, itemStyle: { color: item.id === selectedId ? item.color : undefined } })), barWidth: '44%', itemStyle: { borderRadius: [8, 8, 0, 0], color: { type: 'linear', x: 0, y: 1, x2: 0, y2: 0, colorStops: [{ offset: 0, color: '#0b6f72' }, { offset: 1, color: '#f6c873' }] } } }],
  };
}

function factorImpactOption(): EChartsOption {
  const factors = [['气候条件', 0.29], ['地形地貌', 0.24], ['材料可得性', 0.2], ['水文条件', 0.13], ['文化传统', 0.08], ['交通条件', 0.06]] as const;
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 6, right: 28, bottom: 8, left: 72, containLabel: true },
    xAxis: { type: 'value', max: 0.3, axisLabel: { color: 'rgba(216,239,233,0.62)' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } } },
    yAxis: { type: 'category', inverse: true, data: factors.map(([name]) => name), axisLabel: { color: '#dffdf5', fontSize: 11 }, axisTick: { show: false }, axisLine: { show: false } },
    series: [{ type: 'bar', data: factors.map(([, value]) => value), barWidth: 10, label: { show: true, position: 'right', color: '#f8dfaa', formatter: ({ value }) => Number(value).toFixed(2) }, itemStyle: { borderRadius: [0, 8, 8, 0], color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0, colorStops: [{ offset: 0, color: '#1f8e8b' }, { offset: 1, color: '#f6c873' }] } } }],
  };
}

function LineagePage() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.7fr)_minmax(0,0.85fr)]">
      <ChartCard title="各谱系样本占比" subtitle="示意性地域营造谱系归纳" option={batchOption()} />
      <LineageDiagram />
      <div className="grid min-w-0 grid-cols-1 gap-5">
        <ChartCard title="影响强度" subtitle="综合权重示意" option={materialOption()} />
        <DataNotes compact />
      </div>
      <ChartCard className="xl:col-span-1" title="谱系样本趋势" subtitle="按历史阶段的样本叙事线索" option={lineageOption()} />
      <LineageCards />
    </div>
  );
}

function SearchPage() {
  const [query, setQuery] = useState('');
  const rows = featuredCases.filter((row) => {
    const text = `${row.province}${row.city}${row.county}${row.village_name}${row.residence_type}${row.main_material}`;
    return text.includes(query.trim());
  });
  const active = rows[0] ?? featuredCases[0];

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="panel-frame min-w-0 rounded-lg p-4">
        <div className="mb-4 flex min-w-0 items-center gap-2">
          <Search className="h-5 w-5 shrink-0 text-jade" />
          <h2 className="font-display text-xl font-semibold tracking-normal text-gold">多条件筛选</h2>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full min-w-0 rounded-md border border-jade/30 bg-ink/70 px-3 py-2 text-sm text-teal-50 outline-none focus:border-jade"
          placeholder="搜索省份 / 村名 / 民居类型 / 材料"
        />
        <div className="mt-4 grid min-w-0 grid-cols-2 gap-2">
          {['第一批', '第二批', '第三批', '第四批', '近水', '背山', '有图片', '高置信'].map((item) => (
            <button
              key={item}
              type="button"
              className="min-w-0 rounded-md border border-gold/20 bg-white/[0.03] px-2 py-2 text-sm text-teal-50/80 hover:border-jade/50"
            >
              <span className="truncate">{item}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-frame min-w-0 rounded-lg p-3 sm:p-4">
        <div className="mb-3 flex min-w-0 items-center justify-between gap-3">
          <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold">共 {rows.length} 条结果</h2>
          <button type="button" className="shrink-0 rounded-md border border-jade/30 px-3 py-1.5 text-sm text-jade">
            卡片视图
          </button>
        </div>
        <div className="scrollbar-soft flex max-h-[720px] min-w-0 flex-col gap-3 overflow-y-auto pr-1">
          {rows.map((row, index) => (
            <article key={`${row.province}-${row.county}-${row.village_name}-${index}`} className="min-w-0 rounded-md border border-jade/15 bg-white/[0.03] p-3">
              <div className="flex min-w-0 gap-3">
                <div className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden rounded border border-gold/20 bg-jade/10">
                  {row.image_url ? (
                    <img src={row.image_url} alt={row.village_name} className="h-full w-full object-cover" />
                  ) : (
                    <ImageOff className="h-8 w-8 text-teal-100/45" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-lg font-semibold tracking-normal text-gold">{row.village_name}</h3>
                  <p className="mt-1 truncate text-sm text-teal-100/70">
                    {row.province} &gt; {row.city || row.county} &gt; {row.county}
                  </p>
                  <div className="mt-2 flex min-w-0 flex-wrap gap-2">
                    {[row.residence_type, row.roof_type, row.main_material, row.layout_type].filter(Boolean).map((tag, tagIndex) => (
                      <span key={`${tag}-${tagIndex}`} className="min-w-0 rounded border border-jade/20 bg-jade/10 px-2 py-0.5 text-xs text-teal-50">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel-frame min-w-0 rounded-lg p-4">
        <div className="mb-3 flex min-w-0 items-center gap-2">
          <BookOpen className="h-5 w-5 shrink-0 text-jade" />
          <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold">案例详情</h2>
        </div>
        {active ? (
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-semibold tracking-normal text-teal-50">{active.village_name}</h3>
            <p className="mt-2 text-sm text-teal-100/70">
              {active.province} / {active.city || active.county} / {active.county}
            </p>
            <dl className="mt-4 grid min-w-0 grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {[
                ['民居类型', active.residence_type],
                ['屋顶类型', active.roof_type],
                ['主要材料', active.main_material],
                ['布局类型', active.layout_type],
              ].map(([key, value]) => (
                <div key={key} className="min-w-0 rounded border border-gold/15 p-2">
                  <dt className="text-teal-100/50">{key}</dt>
                  <dd className="truncate text-gold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-teal-50/80">{active.raw_description || '该样本暂无详情描述。'}</p>
            {active.source_url ? (
              <a
                href={active.source_url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-w-0 items-center gap-2 rounded-md border border-jade/30 px-3 py-2 text-sm text-jade"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>查看来源</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

type SearchCase = Record<string, unknown> & {
  batch?: string;
  province?: string;
  city?: string;
  county?: string;
  township?: string;
  village_name?: string;
  raw_text?: string;
  residence_type?: string;
  roof_type?: string;
  main_material?: string;
  layout_type?: string;
  terrain_type?: string;
  near_water?: string;
  backed_by_mountain?: string;
  siting_keywords?: string;
  building_keywords?: string;
  raw_description?: string;
  image_url?: string;
  source_title?: string;
  source_url?: string;
  source_site?: string;
  confidence?: string | number;
  remark?: string;
};

type SearchFilters = {
  batch: string;
  province: string;
  city: string;
  residenceType: string;
  roofType: string;
  material: string;
  layout: string;
  terrain: string;
  nearWater: string;
  backed: string;
  confidence: string;
  hasImage: string;
  hasDescription: string;
};

const searchUnset = '不限';
const searchPageSize = 20;
const allCaseRows = caseRows as SearchCase[];
const defaultSearchFilters: SearchFilters = {
  batch: searchUnset,
  province: searchUnset,
  city: searchUnset,
  residenceType: searchUnset,
  roofType: searchUnset,
  material: searchUnset,
  layout: searchUnset,
  terrain: searchUnset,
  nearWater: searchUnset,
  backed: searchUnset,
  confidence: searchUnset,
  hasImage: searchUnset,
  hasDescription: searchUnset,
};

function SearchPageV2() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(defaultSearchFilters);
  const [sortMode, setSortMode] = useState('default');
  const [page, setPage] = useState(1);
  const [selectedKey, setSelectedKey] = useState('');
  const [expanded, setExpanded] = useState(false);

  const filteredRows = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const rows = allCaseRows.filter((row, index) => {
      if (keyword && !getCaseSearchText(row).toLowerCase().includes(keyword)) return false;
      if (!matchFilter(row.batch, filters.batch)) return false;
      if (!matchFilter(row.province, filters.province)) return false;
      if (!matchFilter(row.city, filters.city)) return false;
      if (!matchFilter(row.residence_type, filters.residenceType)) return false;
      if (!matchFilter(row.roof_type, filters.roofType)) return false;
      if (!matchFilter(row.main_material, filters.material)) return false;
      if (!matchFilter(row.layout_type, filters.layout)) return false;
      if (!matchFilter(row.terrain_type, filters.terrain)) return false;
      if (!matchBoolean(row.near_water, filters.nearWater)) return false;
      if (!matchBoolean(row.backed_by_mountain, filters.backed)) return false;
      if (!matchConfidence(row, filters.confidence)) return false;
      if (!matchPresence(row.image_url, filters.hasImage)) return false;
      if (!matchPresence(row.raw_description || row.raw_text, filters.hasDescription)) return false;
      return Boolean(getCaseKey(row, index));
    });
    return [...rows].sort((left, right) => sortCases(left, right, sortMode));
  }, [query, filters, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / searchPageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredRows.slice((safePage - 1) * searchPageSize, safePage * searchPageSize);
  const selectedRow = filteredRows.find((row) => getCaseKey(row, allCaseRows.indexOf(row)) === selectedKey) ?? pageRows[0] ?? filteredRows[0] ?? allCaseRows[0];
  const activeKey = selectedKey || (selectedRow ? getCaseKey(selectedRow, allCaseRows.indexOf(selectedRow)) : '');

  const updateFilters = (patch: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };
  const resetAll = () => {
    setQuery('');
    setFilters(defaultSearchFilters);
    setSortMode('default');
    setPage(1);
    setSelectedKey('');
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-12 2xl:gap-4">
      <section className="min-w-0 xl:col-span-3">
        <div className="flex h-full min-w-0 flex-col justify-center">
          <p className="text-sm font-semibold text-jade/90">第五屏</p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-normal text-gold lg:text-4xl">第五屏：居境寻踪</h2>
          <p className="mt-2 text-base leading-snug text-teal-50/78 lg:text-lg">8155处传统民居样本的检索、溯源与细读</p>
        </div>
      </section>

      <section className="min-w-0 xl:col-span-9">
        <PanelFrame className="p-3">
          <div className="grid min-w-0 grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
            <label className="flex min-w-0 items-center gap-2 rounded-md border border-jade/25 bg-ink/72 px-3 py-2">
              <Search className="h-5 w-5 shrink-0 text-jade" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 bg-transparent text-sm text-teal-50 outline-none placeholder:text-teal-100/42"
                placeholder="搜索省份 / 村名 / 民居类型 / 材料关键词，支持模糊匹配"
              />
            </label>
            <button type="button" className="rounded-md border border-jade bg-jade/12 px-5 py-2 font-display text-gold shadow-[0_0_18px_rgba(35,214,199,0.12)]">搜索</button>
            <button type="button" className="rounded-md border border-gold/25 bg-white/[0.03] px-4 py-2 text-sm text-teal-50/82">高级筛选</button>
            <button type="button" onClick={resetAll} className="rounded-md border border-jade/25 bg-ink/60 px-4 py-2 text-sm text-jade">重置</button>
          </div>
          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2 text-xs text-teal-100/66">
            <span className="rounded border border-gold/25 bg-gold/10 px-2 py-1 text-gold">共 {filteredRows.length.toLocaleString()} 条结果</span>
            <span>搜索范围：省、市、县、村名、类型、屋顶、材料、布局、地形、来源与原文描述</span>
          </div>
        </PanelFrame>
      </section>

      <section className="min-h-0 min-w-0 xl:col-span-3">
        <SearchFilterPanel filters={filters} updateFilters={updateFilters} resetFilters={() => updateFilters(defaultSearchFilters)} />
      </section>
      <section className="min-h-0 min-w-0 xl:col-span-5">
        <SearchResultList
          rows={pageRows}
          total={filteredRows.length}
          page={safePage}
          totalPages={totalPages}
          sortMode={sortMode}
          selectedKey={activeKey}
          onSort={(value) => {
            setSortMode(value);
            setPage(1);
          }}
          onPage={setPage}
          onSelect={(row) => {
            const index = allCaseRows.indexOf(row);
            setSelectedKey(getCaseKey(row, index));
            setExpanded(false);
          }}
        />
      </section>
      <section className="min-h-0 min-w-0 xl:col-span-4">
        <CaseDetailPanel item={selectedRow} expanded={expanded} onExpanded={setExpanded} />
      </section>

      <section className="min-w-0 xl:col-span-4">
        <DataQualityPanel />
      </section>
      <section className="min-w-0 xl:col-span-4">
        <StableKeyPanel />
      </section>
      <section className="min-w-0 xl:col-span-4">
        <SourceTimelinePanel />
      </section>
    </div>
  );
}

function SearchFilterPanel({
  filters,
  updateFilters,
  resetFilters,
}: {
  filters: SearchFilters;
  updateFilters: (patch: Partial<SearchFilters>) => void;
  resetFilters: () => void;
}) {
  const provinceRows = filters.province === searchUnset ? allCaseRows : allCaseRows.filter((row) => cleanValue(row.province) === filters.province);
  return (
    <PanelFrame className="h-full p-3">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <PanelTitle icon={<Filter className="h-5 w-5 text-jade" />} title="多条件筛选" subtitle="AND 逻辑实时过滤样本" />
        <button type="button" onClick={resetFilters} className="shrink-0 rounded border border-gold/25 px-2 py-1 text-xs text-gold">清空筛选</button>
      </div>
      <div className="scrollbar-soft max-h-[610px] space-y-3 overflow-y-auto pr-1">
        <FilterSelect label="省份" value={filters.province} options={[searchUnset, ...getSearchOptions(allCaseRows, 'province', 34)]} onChange={(value) => updateFilters({ province: value, city: searchUnset })} />
        <FilterSelect label="城市" value={filters.city} options={[searchUnset, ...getSearchOptions(provinceRows, 'city', 80)]} onChange={(value) => updateFilters({ city: value })} />
        <FilterChips label="批次" value={filters.batch} options={[searchUnset, '第一批', '第二批', '第三批', '第四批', '第五批', '第六批']} onChange={(value) => updateFilters({ batch: value })} />
        <FilterChips label="民居类型" value={filters.residenceType} options={[searchUnset, ...getSearchOptions(allCaseRows, 'residence_type', 5)]} onChange={(value) => updateFilters({ residenceType: value })} />
        <FilterChips label="屋顶类型" value={filters.roofType} options={[searchUnset, ...getSearchOptions(allCaseRows, 'roof_type', 5)]} onChange={(value) => updateFilters({ roofType: value })} />
        <FilterChips label="主要材料" value={filters.material} options={[searchUnset, ...getSearchOptions(allCaseRows, 'main_material', 5)]} onChange={(value) => updateFilters({ material: value })} />
        <FilterChips label="布局类型" value={filters.layout} options={[searchUnset, ...getSearchOptions(allCaseRows, 'layout_type', 5)]} onChange={(value) => updateFilters({ layout: value })} />
        <FilterChips label="地形类型" value={filters.terrain} options={[searchUnset, ...getSearchOptions(allCaseRows, 'terrain_type', 5)]} onChange={(value) => updateFilters({ terrain: value })} />
        <FilterChips label="近水" value={filters.nearWater} options={[searchUnset, '是', '否']} onChange={(value) => updateFilters({ nearWater: value })} />
        <FilterChips label="背山" value={filters.backed} options={[searchUnset, '是', '否']} onChange={(value) => updateFilters({ backed: value })} />
        <FilterChips label="置信度" value={filters.confidence} options={[searchUnset, '高', '中', '低', '未明确']} onChange={(value) => updateFilters({ confidence: value })} />
        <FilterChips label="是否有图片" value={filters.hasImage} options={[searchUnset, '有', '无']} onChange={(value) => updateFilters({ hasImage: value })} />
        <FilterChips label="是否有描述" value={filters.hasDescription} options={[searchUnset, '有', '无']} onChange={(value) => updateFilters({ hasDescription: value })} />
      </div>
    </PanelFrame>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block font-display text-sm text-gold">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full min-w-0 rounded border border-jade/25 bg-ink/80 px-2 py-2 text-sm text-teal-50 outline-none [&>option]:bg-ink [&>option]:text-teal-50">
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function FilterChips({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 font-display text-sm text-gold">{label}</div>
      <div className="flex min-w-0 flex-wrap gap-1.5">
        {options.map((option) => (
          <button key={option} type="button" onClick={() => onChange(option)} className={`rounded border px-2 py-1 text-xs transition ${value === option ? 'border-jade bg-jade/18 text-gold' : 'border-jade/18 bg-white/[0.025] text-teal-50/72 hover:border-jade/45'}`}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function SearchResultList({
  rows,
  total,
  page,
  totalPages,
  sortMode,
  selectedKey,
  onSort,
  onPage,
  onSelect,
}: {
  rows: SearchCase[];
  total: number;
  page: number;
  totalPages: number;
  sortMode: string;
  selectedKey: string;
  onSort: (value: string) => void;
  onPage: (page: number) => void;
  onSelect: (row: SearchCase) => void;
}) {
  return (
    <PanelFrame className="h-full p-3">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-3 border-b border-gold/20 pb-2">
        <PanelTitle icon={<Search className="h-5 w-5 text-jade" />} title="案例检索结果" subtitle={`共 ${total.toLocaleString()} 条结果`} />
        <select value={sortMode} onChange={(event) => onSort(event.target.value)} className="shrink-0 rounded border border-jade/25 bg-ink/80 px-2 py-1.5 text-xs text-teal-50 outline-none [&>option]:bg-ink">
          <option value="default">默认排序</option>
          <option value="confidence">置信度优先</option>
          <option value="image">有图优先</option>
          <option value="batch">批次优先</option>
        </select>
      </div>
      <div className="scrollbar-soft flex h-[570px] min-w-0 flex-col gap-2 overflow-y-auto pr-1 2xl:h-[650px]">
        {rows.map((row, index) => {
          const key = getCaseKey(row, allCaseRows.indexOf(row));
          const active = key === selectedKey;
          return (
            <button key={key} type="button" onClick={() => onSelect(row)} className={`min-w-0 rounded-md border p-2 text-left transition ${active ? 'border-gold/75 bg-gold/10 shadow-[0_0_18px_rgba(246,200,115,0.12)]' : 'border-jade/15 bg-white/[0.03] hover:border-jade/45'}`}>
              <div className="flex min-w-0 gap-3">
                <CaseThumb item={row} className="h-20 w-28" />
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <h3 className="truncate font-display text-lg text-gold">{cleanValue(row.village_name)}</h3>
                    <span className="shrink-0 rounded border border-gold/25 px-1.5 py-0.5 text-[11px] text-gold">{getConfidenceLabel(row)}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-teal-100/66">{formatPath(row)}</p>
                  <CaseListTags row={row} />
                  <p className="mt-1 truncate text-[11px] text-teal-100/48">{cleanValue(row.source_site || row.source_title)}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex min-w-0 items-center justify-between gap-2 text-xs text-teal-100/68">
        <span>第 {page} / {totalPages} 页</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded border border-jade/25 px-3 py-1 disabled:opacity-40">上一页</button>
          <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className="rounded border border-jade/25 px-3 py-1 disabled:opacity-40">下一页</button>
        </div>
      </div>
    </PanelFrame>
  );
}

function CaseDetailPanel({ item, expanded, onExpanded }: { item?: SearchCase; expanded: boolean; onExpanded: (value: boolean) => void }) {
  if (!item) return <PanelFrame className="h-full p-3"><PanelTitle icon={<BookOpen className="h-5 w-5 text-jade" />} title="案例详情" subtitle="暂无匹配样本" /></PanelFrame>;
  const text = cleanValue(item.raw_description || item.raw_text);
  const sourceUrl = cleanValue(item.source_url);
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<BookOpen className="h-5 w-5 text-jade" />} title="案例详情" subtitle="数字档案抽屉" />
      <div className="scrollbar-soft mt-3 max-h-[650px] min-w-0 overflow-y-auto pr-1 2xl:max-h-[730px]">
        <CaseThumb item={item} className="h-40 w-full" />
        <h3 className="mt-3 font-display text-3xl leading-tight text-gold">{cleanValue(item.village_name)}</h3>
        <p className="mt-1 truncate text-sm text-teal-100/68">{formatPath(item)}</p>
        <div className="mt-2 rounded border border-jade/15 bg-white/[0.025] px-2 py-1 text-[11px] text-teal-100/62">stableKey：{getCaseKey(item, allCaseRows.indexOf(item))}</div>
        <FieldGrid title="基本信息" rows={[['批次', item.batch], ['省份', item.province], ['城市', item.city], ['县区', item.county], ['乡镇', item.township], ['村名', item.village_name]]} />
        <FieldGrid title="建筑特征" rows={[['民居类型', item.residence_type], ['屋顶类型', item.roof_type], ['主要材料', item.main_material], ['布局类型', item.layout_type], ['地形类型', item.terrain_type], ['近水', item.near_water], ['背山', item.backed_by_mountain]]} />
        <div className="mt-3 rounded-md border border-gold/15 bg-white/[0.03] p-3">
          <div className="mb-1 font-display text-base text-gold">文本说明</div>
          <p className={`${expanded ? '' : 'line-clamp-5'} text-xs leading-relaxed text-teal-50/75`}>{text}</p>
          {text.length > 120 ? <button type="button" onClick={() => onExpanded(!expanded)} className="mt-2 text-xs text-jade">{expanded ? '收起' : '展开'}</button> : null}
        </div>
        <FieldGrid title="来源信息" rows={[['来源标题', item.source_title], ['来源站点', item.source_site], ['数据质量', getConfidenceLabel(item)], ['备注', item.remark]]} />
        {sourceUrl !== '未明确' ? (
          <a href={sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-md border border-jade/30 px-3 py-2 text-sm text-jade">
            <ExternalLink className="h-4 w-4" />
            打开来源
          </a>
        ) : null}
      </div>
    </PanelFrame>
  );
}

function CaseListTags({ row }: { row: SearchCase }) {
  const values = [row.residence_type, row.roof_type, row.main_material, row.layout_type, row.terrain_type];
  const validTags = values.map(cleanValue).filter((tag) => tag !== '未明确');
  const unknownCount = values.length - validTags.length;

  return (
    <div className="mt-2 flex min-w-0 flex-wrap gap-1.5">
      {validTags.slice(0, 5).map((tag, tagIndex) => (
        <span key={`${tag}-${tagIndex}`} className="rounded border border-jade/18 bg-jade/10 px-1.5 py-0.5 text-[11px] text-teal-50/82">
          {tag}
        </span>
      ))}
      {unknownCount > 0 ? (
        <span className="rounded border border-teal-100/12 bg-white/[0.025] px-1.5 py-0.5 text-[11px] text-teal-100/42">
          {unknownCount} 项未明确
        </span>
      ) : null}
    </div>
  );
}

function FieldGrid({ title, rows }: { title: string; rows: Array<[string, unknown]> }) {
  return (
    <div className="mt-3">
      <div className="mb-1 font-display text-base text-gold">{title}</div>
      <dl className="grid min-w-0 grid-cols-2 gap-1.5 text-xs">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0 rounded border border-jade/12 bg-white/[0.025] px-2 py-1.5">
            <dt className="text-teal-100/48">{label}</dt>
            <dd className="truncate text-teal-50">{cleanValue(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function DataQualityPanel() {
  const cards = [
    ['高置信样本', 2077, '25.45%', ShieldCheck],
    ['未明确样本', 6078, '74.55%', Filter],
    ['图片有效样本', 2077, '25.45%', ImageOff],
    ['描述有效样本', 2077, '25.45%', BookOpen],
  ] as const;
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<ShieldCheck className="h-5 w-5 text-jade" />} title="数据质量说明" subtitle="人工校验与规则检测的综合评估结果" />
      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2">
        {cards.map(([label, value, percent, Icon]) => (
          <article key={label} className="rounded-md border border-jade/15 bg-white/[0.03] px-3 py-2">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <Icon className="h-4 w-4 shrink-0 text-jade" />
              <span className="shrink-0 rounded border border-gold/20 bg-gold/10 px-2 py-0.5 text-[11px] text-gold">{percent}</span>
            </div>
            <div className="mt-1 font-display text-2xl leading-none text-gold">{value.toLocaleString()}</div>
            <div className="mt-1 truncate text-xs text-teal-100/62">{label}</div>
          </article>
        ))}
      </div>
      <div className="mt-3 rounded-md border border-jade/15 bg-white/[0.025] px-3 py-2 text-xs leading-relaxed text-teal-50/70">
        未明确字段作为独立类别保留，不在统计中删除，保证检索与溯源链路可复核。
      </div>
    </PanelFrame>
  );
}

function StableKeyPanel() {
  const fields = [
    ['批次', '来源阶段', Layers3],
    ['置信度', '质量判断', ShieldCheck],
    ['未明确', '独立保留', Filter],
    ['来源链接', '可追溯', ExternalLink],
  ] as const;
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<Layers3 className="h-5 w-5 text-jade" />} title="字段说明" subtitle="检索与校验字段含义" />
      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2">
        {fields.map(([label, desc, Icon]) => (
          <article key={label} className="rounded-md border border-jade/15 bg-white/[0.03] px-3 py-2">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <Icon className="h-4 w-4 shrink-0 text-jade" />
              <span className="shrink-0 rounded border border-gold/20 bg-gold/10 px-2 py-0.5 text-[11px] text-gold">{desc}</span>
            </div>
            <div className="mt-2 font-display text-2xl leading-none text-gold">{label}</div>
            <div className="mt-1 truncate text-xs text-teal-100/62">
              {label === '批次' ? '名录公布批次' : label === '置信度' ? '字段完整度校验' : label === '未明确' ? '缺失字段不删除' : '公开来源记录'}
            </div>
          </article>
        ))}
      </div>
      <div className="mt-3 rounded-md border border-jade/15 bg-white/[0.025] px-3 py-2 text-xs leading-relaxed text-teal-100/58">
        同名村落通过批次与行政区划组合字段区分，保证详情与来源记录可复核。
      </div>
    </PanelFrame>
  );
}

function SourceTimelinePanel() {
  const sources = [
    ['传统村落名录', '主体来源', BookOpen],
    ['数字博物馆', '图文资料', ImageOff],
    ['住建公开资料', '政策名录', ShieldCheck],
    ['地方志 / 文保', '背景补充', Layers3],
  ] as const;
  return (
    <PanelFrame className="h-full p-3">
      <PanelTitle icon={<Route className="h-5 w-5 text-jade" />} title="来源构成" subtitle="样本来源类型与溯源依据" />
      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2">
        {sources.map(([title, desc, Icon]) => (
          <article key={title} className="rounded-md border border-jade/15 bg-white/[0.03] px-3 py-2">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <Icon className="h-4 w-4 shrink-0 text-jade" />
              <span className="shrink-0 rounded border border-gold/20 bg-gold/10 px-2 py-0.5 text-[11px] text-gold">{desc}</span>
            </div>
            <div className="mt-2 truncate font-display text-xl leading-tight text-gold">{title}</div>
            <div className="mt-1 truncate text-xs text-teal-100/62">
              {title === '传统村落名录' ? '批次与样本主体' : title === '数字博物馆' ? '图像与案例介绍' : title === '住建公开资料' ? '公示与保护信息' : '历史文化描述'}
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 rounded-md border border-jade/15 bg-white/[0.025] px-3 py-2 text-xs leading-relaxed text-teal-100/58">
        来源类型用于说明资料整理依据，具体来源以案例详情中的 source_title / source_site / source_url 为准。
      </p>
    </PanelFrame>
  );
}

function CaseThumb({ item, className }: { item: SearchCase; className: string }) {
  const image = cleanValue(item.image_url);
  return (
    <div className={`grid shrink-0 place-items-center overflow-hidden rounded border border-gold/20 bg-jade/10 ${className}`}>
      {image !== '未明确' ? <img src={image} alt={cleanValue(item.village_name)} className="h-full w-full object-cover" /> : <BuildingSketch />}
    </div>
  );
}

function cleanValue(value: unknown) {
  const text = String(value ?? '').trim();
  return text || '未明确';
}

function getCaseKey(row: SearchCase, index: number) {
  return [row.batch, row.province, row.city, row.county, row.township, row.village_name].map(cleanValue).join('|') + `|${index}`;
}

function formatPath(row: SearchCase) {
  return [row.province, row.city, row.county, row.township].map(cleanValue).filter((item) => item !== '未明确').join(' > ') || '未明确';
}

function getCaseSearchText(row: SearchCase) {
  return [row.province, row.city, row.county, row.township, row.village_name, row.residence_type, row.roof_type, row.main_material, row.layout_type, row.terrain_type, row.source_title, row.raw_description, row.raw_text].map(cleanValue).join(' ');
}

function matchFilter(value: unknown, filter: string) {
  return filter === searchUnset || cleanValue(value) === filter;
}

function matchBoolean(value: unknown, filter: string) {
  if (filter === searchUnset) return true;
  const text = cleanValue(value);
  if (filter === '是') return text === '是' || text.includes('是');
  if (filter === '否') return text === '否' || text.includes('否');
  return true;
}

function matchPresence(value: unknown, filter: string) {
  if (filter === searchUnset) return true;
  const present = cleanValue(value) !== '未明确';
  return filter === '有' ? present : !present;
}

function getConfidenceLabel(row: SearchCase) {
  const value = row.confidence;
  if (typeof value === 'number') return value >= 0.7 ? '高' : value >= 0.4 ? '中' : '低';
  const text = cleanValue(value);
  if (text === '未明确') return cleanValue(row.raw_description) !== '未明确' ? '高' : '未明确';
  if (text.includes('高')) return '高';
  if (text.includes('中')) return '中';
  if (text.includes('低')) return '低';
  const numeric = Number(text);
  return Number.isFinite(numeric) ? (numeric >= 0.7 ? '高' : numeric >= 0.4 ? '中' : '低') : text;
}

function matchConfidence(row: SearchCase, filter: string) {
  return filter === searchUnset || getConfidenceLabel(row) === filter;
}

function getSearchOptions(rows: SearchCase[], key: keyof SearchCase, limit: number) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = cleanValue(row[key]);
    if (value === '未明确') continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value]) => value);
}

function sortCases(left: SearchCase, right: SearchCase, mode: string) {
  if (mode === 'confidence') return confidenceScore(right) - confidenceScore(left);
  if (mode === 'image') return Number(cleanValue(right.image_url) !== '未明确') - Number(cleanValue(left.image_url) !== '未明确');
  if (mode === 'batch') return cleanValue(left.batch).localeCompare(cleanValue(right.batch), 'zh-Hans-CN');
  return allCaseRows.indexOf(left) - allCaseRows.indexOf(right);
}

function confidenceScore(row: SearchCase) {
  const label = getConfidenceLabel(row);
  return label === '高' ? 3 : label === '中' ? 2 : label === '低' ? 1 : 0;
}

function ChinaMapPanel() {
  const highlight = topProvinces.find((row) => row.province === '浙江省') ?? topProvinces[0];
  const percent = ((highlight.sample_count / totalSamples) * 100).toFixed(2);
  const max = Math.max(...topProvinces.map((row) => row.sample_count));
  const mapPoints = [
    { name: '新疆', x: 18, y: 38, value: 49 },
    { name: '青海', x: 35, y: 58, value: 183 },
    { name: '四川', x: 48, y: 68, value: 396 },
    { name: '云南', x: 47, y: 82, value: 777 },
    { name: '山西', x: 63, y: 46, value: 619 },
    { name: '浙江', x: 78, y: 65, value: 701 },
    { name: '福建', x: 76, y: 75, value: 552 },
    { name: '湖南', x: 64, y: 69, value: 704 },
    { name: '贵州', x: 57, y: 74, value: 757 },
    { name: '安徽', x: 72, y: 59, value: 470 },
  ];

  return (
    <section className="panel-frame map-panel min-w-0 rounded-lg p-3 sm:p-4">
      <div className="mb-2 flex min-w-0 items-center justify-between gap-3 border-b border-gold/20 pb-2">
        <div className="flex min-w-0 items-center gap-2">
          <MapPinned className="h-5 w-5 shrink-0 text-jade" />
          <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold lg:text-2xl">
            中国传统民居空间分布
          </h2>
        </div>
        <MapLegend />
      </div>
      <div className="relative h-[360px] min-w-0 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.14),transparent_62%)] sm:h-[420px] lg:h-[430px] 2xl:h-[470px]">
        <div className="radar-rings absolute inset-0" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" role="img" aria-label="中国省级分布热力主视觉">
          <defs>
            <linearGradient id="chinaHeat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#108f8b" />
              <stop offset="55%" stopColor="#53c48f" />
              <stop offset="100%" stopColor="#f6c873" />
            </linearGradient>
            <filter id="mapGlow">
              <feGaussianBlur stdDeviation="1.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M9 40 L18 30 L31 28 L42 21 L53 24 L63 18 L78 22 L90 34 L86 45 L94 55 L82 62 L78 75 L64 78 L52 89 L39 80 L28 83 L21 70 L10 64 L17 52 Z"
            fill="url(#chinaHeat)"
            fillOpacity="0.74"
            stroke="#9cfcef"
            strokeWidth="0.55"
            filter="url(#mapGlow)"
          />
          <path d="M18 30 L26 46 L20 63 M31 28 L41 49 L39 80 M53 24 L55 48 L52 89 M69 22 L68 52 L64 78 M82 30 L75 58 L78 75 M10 64 L34 61 L52 66 L82 62" fill="none" stroke="rgba(223,253,245,0.35)" strokeWidth="0.25" />
          <path d="M73 82 L82 79 L89 84 L84 91 L75 89 Z" fill="#147e7d" stroke="#9cfcef" strokeWidth="0.35" opacity="0.85" />
          {mapPoints.map((point) => {
            const active = point.name === '浙江' || point.name === '安徽';
            const size = 5 + (point.value / max) * 7;
            return (
              <g key={point.name}>
                <circle cx={point.x} cy={point.y} r={size / 2} fill={active ? '#f6c873' : '#2de0c9'} fillOpacity={active ? 0.85 : 0.45} stroke={active ? '#fff0bc' : '#9cfcef'} strokeWidth="0.35" />
                <text x={point.x} y={point.y - size / 2 - 1.5} textAnchor="middle" fill="#effff9" fontSize="2.8" fontFamily="KaiTi, STKaiti, serif">
                  {point.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="absolute right-4 top-1/2 min-w-0 -translate-y-1/2 rounded-md border border-gold/45 bg-ink/82 p-4 shadow-[0_0_28px_rgba(246,200,115,0.18)]">
          <div className="font-display text-2xl font-semibold text-gold">{highlight.province}</div>
          <div className="mt-3 grid grid-cols-[auto_auto] gap-x-4 gap-y-2 text-sm">
            <span className="text-teal-100/65">样本数</span>
            <span className="text-right text-lg text-jade">{highlight.sample_count}</span>
            <span className="text-teal-100/65">占全国</span>
            <span className="text-right text-lg text-jade">{percent}%</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4 min-w-0 rounded-md border border-jade/20 bg-ink/75 p-3">
          <div className="mb-2 text-xs text-teal-100/70">样本数量（处）</div>
          {['> 700', '500 - 700', '300 - 500', '100 - 300', '< 100'].map((item, index) => (
            <div key={item} className="flex items-center gap-2 text-xs text-teal-50/78">
              <span
                className="h-3 w-5 rounded-sm"
                style={{ background: ['#f6c873', '#9fd27d', '#31d6c7', '#147e7d', '#0b4c55'][index] }}
              />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="absolute bottom-4 right-5 h-20 w-24 rounded border border-gold/35 bg-ink/65 p-2">
          <div className="h-full w-full rounded-sm border border-jade/20 bg-[radial-gradient(circle_at_30%_40%,rgba(35,214,199,0.5)_1px,transparent_2px),radial-gradient(circle_at_70%_70%,rgba(246,200,115,0.4)_1px,transparent_2px)] bg-[length:18px_18px]" />
          <div className="mt-1 text-center text-xs text-teal-100/70">南海诸岛</div>
        </div>
      </div>
    </section>
  );
}

function MapLegend() {
  return (
    <div className="hidden min-w-0 items-center gap-2 text-xs text-teal-100/60 sm:flex">
      <span className="h-2 w-16 rounded bg-gradient-to-r from-[#147e7d] via-jade to-gold" />
      <span className="truncate">省级热力</span>
    </div>
  );
}

function RegionSharePanel() {
  const max = Math.max(...regionShareRows.map((row) => row.count));
  return (
    <PanelFrame className="h-full p-2 2xl:p-3">
      <div className={panelStyles.compactTitleBar}>
        <BarIcon />
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold lg:text-2xl">区域占比概览</h2>
          <p className="mt-1 text-xs text-teal-100/65">单位：处 / 占全国样本比例</p>
        </div>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-8">
        {regionShareRows.map((row) => {
          const percent = (row.count / totalSamples) * 100;
          return (
            <article key={row.region} className="min-w-0 rounded-md border border-jade/15 bg-white/[0.035] p-1.5 2xl:p-2">
              <div className="truncate font-display text-sm text-teal-50 2xl:text-base">{row.region}</div>
              <div className="mt-1 font-display text-lg font-semibold leading-none text-gold 2xl:text-xl">{row.count.toLocaleString()}</div>
              <div className="mt-1 text-[11px] text-gold/90 2xl:text-xs">{percent.toFixed(2)}%</div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-white/10 2xl:h-2">
                <div
                  className={chartTheme.regionProgress}
                  style={{ width: `${Math.max(8, (row.count / max) * 100)}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </PanelFrame>
  );
}

function BarIcon() {
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded border border-jade/30 text-jade">
      <span className="h-3 w-4 bg-[linear-gradient(90deg,#31d6c7_20%,transparent_20%_35%,#31d6c7_35%_55%,transparent_55%_70%,#f6c873_70%)]" />
    </span>
  );
}

function CleanDataNotes() {
  const notes = [
    '数据来源：传统村落名录、数字博物馆及公开资料整理',
    '地图展示为省级样本分布，不代表精确地理点位',
    '未明确字段作为独立类别保留，避免统计偏差',
    '样本经过字段清洗、特征归纳与规则校验',
    '案例唯一标识采用批次与行政区划组合字段',
  ];

  return (
    <PanelFrame className="data-note-panel h-full overflow-hidden p-2.5 2xl:p-3">
      <div className="mb-1.5 flex min-w-0 items-center gap-2">
        <ShieldCheck className="h-5 w-5 shrink-0 text-jade" />
        <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold lg:text-2xl">数据说明</h2>
      </div>
      <ul className="relative z-10 space-y-1.5 text-xs leading-snug text-teal-50/78 2xl:space-y-2 2xl:text-sm">
        {notes.map((note) => (
          <li key={note} className="flex min-w-0 gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
            <span className="min-w-0">{note}</span>
          </li>
        ))}
      </ul>
      <svg className="pointer-events-none absolute bottom-2 right-2 h-24 w-36 opacity-[0.12]" viewBox="0 0 160 100" aria-hidden="true">
        <path d="M8 78 H152 M22 78 V45 H138 V78 M34 45 L80 18 L126 45 M48 78 V55 H66 V78 M94 78 V55 H112 V78" fill="none" stroke="#f6c873" strokeWidth="2" />
        <path d="M28 45 Q80 5 132 45 M40 38 Q80 18 120 38" fill="none" stroke="#31d6c7" strokeWidth="1.4" />
      </svg>
    </PanelFrame>
  );
}

function DataNotes({ compact = false }: { compact?: boolean }) {
  return (
    <PanelFrame className="data-note-panel h-full overflow-hidden p-2.5 2xl:p-3">
      <div className="mb-1.5 flex min-w-0 items-center gap-2">
        <ShieldCheck className="h-5 w-5 shrink-0 text-jade" />
        <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold lg:text-2xl">数据说明</h2>
      </div>
      <ul className="relative z-10 space-y-1.5 text-xs leading-snug text-teal-50/78 2xl:space-y-2 2xl:text-sm">
        <li className="flex min-w-0 gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />经纬度缺失，地图为省级统计可视化</li>
        <li className="flex min-w-0 gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />未明确字段单独统计</li>
        <li className="flex min-w-0 gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />数据来自传统村落名单与特征清洗</li>
        <li className="flex min-w-0 gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />时间范围为 1911 年以前</li>
        {!compact ? <li className="flex min-w-0 gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />村名不可作为唯一 key，需组合批次与行政区字段</li> : null}
      </ul>
      <svg className="pointer-events-none absolute bottom-2 right-2 h-24 w-36 opacity-[0.12]" viewBox="0 0 160 100" aria-hidden="true">
        <path d="M8 78 H152 M22 78 V45 H138 V78 M34 45 L80 18 L126 45 M48 78 V55 H66 V78 M94 78 V55 H112 V78" fill="none" stroke="#f6c873" strokeWidth="2" />
        <path d="M28 45 Q80 5 132 45 M40 38 Q80 18 120 38" fill="none" stroke="#31d6c7" strokeWidth="1.4" />
      </svg>
    </PanelFrame>
  );
}

function RegionList() {
  return (
    <section className="panel-frame min-w-0 rounded-lg p-4">
      <h2 className="font-display text-xl font-semibold tracking-normal text-gold">地域分区列表</h2>
      <div className="mt-4 flex min-w-0 flex-col gap-3">
        {regionTotals.map((row) => (
          <div key={row.region} className="min-w-0 rounded-md border border-jade/15 bg-white/[0.03] p-3">
            <div className="flex min-w-0 items-center justify-between gap-3">
              <span className="truncate text-teal-50">{row.region}</span>
              <span className="shrink-0 font-display text-lg text-gold">{row.count.toLocaleString()}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded bg-white/10">
              <div className="h-full rounded bg-jade" style={{ width: `${(row.count / 3472) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProvincePortrait() {
  const province = topProvinces[0];
  return (
    <section className="panel-frame min-w-0 rounded-lg p-4">
      <h2 className="font-display text-xl font-semibold tracking-normal text-gold">省份特征画像</h2>
      <div className="mt-5 grid min-w-0 place-items-center rounded-md border border-jade/20 bg-jade/10 p-6">
        <MapPinnedIcon />
        <div className="mt-3 font-display text-3xl font-semibold tracking-normal text-teal-50">{province.province}</div>
        <div className="mt-1 text-gold">{province.sample_count} 处样本</div>
      </div>
      <div className="mt-4 flex min-w-0 flex-wrap gap-2">
        {['合院宅', '小青瓦坡顶', '砖木', '街巷式', '临水'].map((tag) => (
          <span key={tag} className="min-w-0 rounded border border-jade/20 bg-jade/10 px-2 py-1 text-sm text-teal-50">
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
}

function MapPinnedIcon() {
  return <Sparkles className="h-16 w-16 text-jade" />;
}

function InsightPanel() {
  return (
    <section className="panel-frame min-w-0 rounded-lg p-4">
      <h2 className="font-display text-xl font-semibold tracking-normal text-gold">营造逻辑解释</h2>
      <div className="mt-4 space-y-3">
        {[
          '山地聚落常依山就势，形成层叠、台地式空间。',
          '近水村落更易形成街巷式或带状布局。',
          '材料选择受地域资源影响，木构、砖木、土石系统分异明显。',
          '平原地区更容易出现合院式院落组织。',
        ].map((text, index) => (
          <div key={text} className="flex min-w-0 gap-3 rounded-md border border-gold/15 bg-white/[0.03] p-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded bg-gold/20 font-display text-gold">{index + 1}</span>
            <p className="min-w-0 text-sm leading-relaxed text-teal-50/78">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CaseHighlight() {
  const item = featuredCases[3] ?? featuredCases[0];
  return (
    <section className="panel-frame min-w-0 rounded-lg p-4">
      <h2 className="font-display text-xl font-semibold tracking-normal text-gold">典型案例</h2>
      <div className="mt-4 min-w-0 rounded-md border border-jade/20 bg-white/[0.03] p-3">
        <h3 className="truncate font-display text-2xl tracking-normal text-teal-50">{item?.village_name ?? '样本案例'}</h3>
        <p className="mt-2 text-sm leading-relaxed text-teal-50/75">{item?.raw_description || '从有效样本中抽取图文记录，用于案例卡片展示。'}</p>
      </div>
    </section>
  );
}

function LineageDiagram() {
  const rows = [
    ['北方平原', '温带大陆性气候', '土坯 / 砖瓦 / 木材', '木构架 / 合院轴线', '四合院 / 大宅院'],
    ['江南水乡', '湿润季风气候', '木材 / 砖瓦', '穿斗架 / 天井院落', '宅院 / 临水民居'],
    ['西南山地', '湿热山地气候', '木材 / 石材 / 竹', '穿斗 / 抬梁 / 吊脚', '吊脚楼 / 干栏'],
    ['闽粤围合', '亚热带沿海气候', '石材 / 砖瓦 / 木材', '围合院落 / 纵深布局', '围屋 / 土楼'],
  ];
  return (
    <section className="panel-frame min-w-0 rounded-lg p-4">
      <h2 className="text-center font-display text-2xl font-semibold tracking-normal text-gold">中国传统民居地域营造谱系图</h2>
      <div className="mt-5 grid min-w-0 grid-cols-1 gap-3">
        {rows.map((row) => (
          <div key={row[0]} className="grid min-w-0 grid-cols-1 gap-2 md:grid-cols-5">
            {row.map((cell, index) => (
              <div key={cell} className="min-w-0 rounded-md border border-jade/20 bg-jade/10 px-3 py-2 text-center text-sm text-teal-50">
                <span className={index === 0 ? 'font-display text-lg text-gold' : ''}>{cell}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function LineageCards() {
  const cards = ['北方合院谱系', '江南水乡谱系', '西南山地谱系', '闽粤围合谱系', '黄土窑居谱系', '青藏/西北石构谱系'];
  return (
    <section className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-2 xl:grid-cols-3">
      {cards.map((card, index) => (
        <article key={card} className="panel-frame min-w-0 rounded-lg p-4">
          <div className="font-display text-3xl text-gold/80">0{index + 1}</div>
          <h3 className="mt-2 truncate font-display text-xl font-semibold tracking-normal text-teal-50">{card}</h3>
          <p className="mt-3 text-sm leading-relaxed text-teal-50/70">
            代表民居类型、材料与空间组织共同构成地域营造的识别线索。
          </p>
        </article>
      ))}
    </section>
  );
}
