import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import type { ECharts, EChartsOption } from 'echarts';
import { BarChart3, MapPinned } from 'lucide-react';
import PanelFrame from './PanelFrame';
import { registerChinaMap, type ChinaGeoJson, type ChinaMapRegisterResult } from '../utils/mapRegistry';
import { getProvinceFullName, getProvinceShortName, provinceNameCandidates } from '../utils/provinceName';
import { chartTheme, panelStyles } from '../styles/dashboardTheme';

export type ProvinceStat = {
  province: string;
  value: number;
};

type ChinaMapChartProps = {
  data: ProvinceStat[];
  total: number;
  highlightProvince?: string;
  className?: string;
};

type ReactEChartsRef = {
  getEchartsInstance: () => ECharts;
};

const provinceMapLabels = new Map<string, string>([
  ['\u5317\u4eac', '\u4eac'],
  ['\u5929\u6d25', '\u6d25'],
  ['\u4e0a\u6d77', '\u6caa'],
  ['\u91cd\u5e86', '\u6e1d'],
  ['\u6cb3\u5317', '\u5180'],
  ['\u5c71\u897f', '\u664b'],
  ['\u8fbd\u5b81', '\u8fbd'],
  ['\u5409\u6797', '\u5409'],
  ['\u9ed1\u9f99\u6c5f', '\u9ed1'],
  ['\u6c5f\u82cf', '\u82cf'],
  ['\u6d59\u6c5f', '\u6d59'],
  ['\u5b89\u5fbd', '\u7696'],
  ['\u798f\u5efa', '\u95fd'],
  ['\u6c5f\u897f', '\u8d63'],
  ['\u5c71\u4e1c', '\u9c81'],
  ['\u6cb3\u5357', '\u8c6b'],
  ['\u6e56\u5317', '\u9102'],
  ['\u6e56\u5357', '\u6e58'],
  ['\u5e7f\u4e1c', '\u7ca4'],
  ['\u6d77\u5357', '\u743c'],
  ['\u56db\u5ddd', '\u5ddd'],
  ['\u8d35\u5dde', '\u9ed4'],
  ['\u4e91\u5357', '\u6ec7'],
  ['\u9655\u897f', '\u9655'],
  ['\u7518\u8083', '\u7518'],
  ['\u9752\u6d77', '\u9752'],
  ['\u53f0\u6e7e', '\u53f0'],
  ['\u5185\u8499\u53e4', '\u8499'],
  ['\u5e7f\u897f', '\u6842'],
  ['\u897f\u85cf', '\u85cf'],
  ['\u5b81\u590f', '\u5b81'],
  ['\u65b0\u7586', '\u65b0'],
  ['\u9999\u6e2f', '\u6e2f'],
  ['\u6fb3\u95e8', '\u6fb3'],
]);

const hiddenDenseAreaLabels = new Set(['\u9999\u6e2f', '\u6fb3\u95e8']);

function getProvinceMapLabel(name: string) {
  if (!name || name.includes('\u5883\u754c\u7ebf')) return '';
  const shortName = getProvinceShortName(name);
  if (hiddenDenseAreaLabels.has(shortName)) return '';
  return provinceMapLabels.get(shortName) ?? shortName;
}

function useIsSmallScreen() {
  const [isSmall, setIsSmall] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 640px)').matches;
  });

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const onChange = () => setIsSmall(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return isSmall;
}

function buildStatLookup(data: ProvinceStat[]) {
  const lookup = new Map<string, ProvinceStat>();
  for (const item of data) {
    const fullName = getProvinceFullName(item.province);
    const shortName = getProvinceShortName(item.province);
    const normalized = { province: fullName, value: item.value };
    lookup.set(fullName, normalized);
    lookup.set(shortName, normalized);
    lookup.set(item.province, normalized);
  }
  return lookup;
}

function getFeatureDisplayName(feature: ChinaGeoJson['features'][number], nameProperty: 'name' | 'fullname') {
  return String(feature.properties?.[nameProperty] ?? feature.properties?.name ?? feature.properties?.fullname ?? '');
}

function getNameProperty(geoJson: ChinaGeoJson): 'name' | 'fullname' {
  return geoJson.features.some((feature) => feature.properties?.name) ? 'name' : 'fullname';
}

function buildMapData(geoJson: ChinaGeoJson, data: ProvinceStat[], nameProperty: 'name' | 'fullname', highlightProvince?: string) {
  const lookup = buildStatLookup(data);
  const highlightCandidates = new Set(highlightProvince ? provinceNameCandidates(highlightProvince) : []);
  return geoJson.features.map((feature) => {
    const rawName = String(feature.properties?.name ?? '');
    const fullName = String(feature.properties?.fullname ?? '');
    const displayName = getFeatureDisplayName(feature, nameProperty);
    const candidates = [
      rawName,
      fullName,
      getProvinceShortName(rawName || fullName),
      getProvinceShortName(fullName || rawName),
      getProvinceFullName(rawName || fullName),
      getProvinceFullName(fullName || rawName),
    ].filter(Boolean);
    const matched = candidates.map((name) => lookup.get(name)).find(Boolean);
    return {
      name: displayName,
      value: matched?.value ?? 0,
      selected: candidates.some((name) => highlightCandidates.has(name)),
    };
  });
}

function buildOption(params: {
  geoJson: ChinaGeoJson;
  data: ProvinceStat[];
  total: number;
  isSmall: boolean;
  highlightProvince?: string;
}): EChartsOption {
  const nameProperty = getNameProperty(params.geoJson);
  const mapData = buildMapData(params.geoJson, params.data, nameProperty, params.highlightProvince);
  const maxValue = Math.max(1, ...mapData.map((item) => Number(item.value) || 0));

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: chartTheme.tooltipBackground,
      borderColor: chartTheme.tooltipBorder,
      textStyle: { color: chartTheme.textGold },
      formatter: (rawParams) => {
        const item = rawParams as { name?: string; value?: number | string };
        const value = Number(item.value || 0);
        const percent = params.total ? ((value / params.total) * 100).toFixed(2) : '0.00';
        return `${item.name ?? ''}<br/>样本数：${value}<br/>占比：${percent}%`;
      },
    },
    visualMap: {
      min: 0,
      max: maxValue,
      left: params.isSmall ? 'center' : 18,
      bottom: params.isSmall ? 6 : 18,
      orient: params.isSmall ? 'horizontal' : 'vertical',
      itemWidth: params.isSmall ? 12 : 16,
      itemHeight: params.isSmall ? 80 : 100,
      text: ['高', '低'],
      textStyle: { color: chartTheme.textGold, fontSize: params.isSmall ? 10 : 12 },
      inRange: {
        color: chartTheme.heatRange,
      },
      calculable: false,
    },
    series: [
      {
        name: '传统民居样本',
        type: 'map',
        map: 'china',
        nameProperty,
        roam: false,
        zoom: params.isSmall ? 1 : 1.08,
        layoutCenter: ['50%', params.isSmall ? '50%' : '52%'],
        layoutSize: params.isSmall ? '94%' : '92%',
        top: params.isSmall ? 28 : 16,
        bottom: params.isSmall ? 54 : 16,
        left: params.isSmall ? 4 : 20,
        right: params.isSmall ? 4 : 20,
        data: mapData,
        selectedMode: 'single',
        label: {
          show: !params.isSmall,
          color: '#f4e7c5',
          fontSize: 10,
          formatter: (item) => getProvinceMapLabel(String(item.name ?? '')),
        },
        labelLayout: {
          hideOverlap: true,
        },
        itemStyle: {
          areaColor: '#0b3a3f',
          borderColor: 'rgba(116, 242, 214, 0.45)',
          borderWidth: 0.8,
          shadowColor: 'rgba(25, 211, 197, 0.25)',
          shadowBlur: 8,
        },
        emphasis: {
          label: {
            show: true,
            color: '#ffffff',
            formatter: (item) => getProvinceMapLabel(String(item.name ?? '')),
          },
          itemStyle: {
            areaColor: '#d8a84e',
            borderColor: '#f4e7c5',
            borderWidth: 1.2,
          },
        },
        select: {
          disabled: false,
          itemStyle: {
            areaColor: '#d8a84e',
          },
        },
      },
    ],
  };
}

export default function ChinaMapChart({ data, total, highlightProvince, className = '' }: ChinaMapChartProps) {
  const [geoJson, setGeoJson] = useState<ChinaGeoJson | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [failure, setFailure] = useState<Extract<ChinaMapRegisterResult, { ok: false }> | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);
  const chartRef = useRef<ReactEChartsRef | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isSmall = useIsSmallScreen();

  useEffect(() => {
    let disposed = false;
    setStatus('loading');
    setFailure(null);
    registerChinaMap().then((result) => {
      if (disposed) return;
      if (result.ok) {
        setGeoJson(result.geoJson);
        setStatus('ready');
      } else {
        setFailure(result);
        setStatus('fallback');
      }
    });
    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const resize = () => chartRef.current?.getEchartsInstance().resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container.parentElement ?? container);
    observer.observe(container);
    resize();

    return () => observer.disconnect();
  }, [status]);

  const highlighted = useMemo(() => {
    const activeProvince = selectedProvince ?? hoveredProvince;
    if (!activeProvince) return null;
    const target = getProvinceFullName(activeProvince);
    return data.find((item) => getProvinceFullName(item.province) === target) ?? null;
  }, [data, hoveredProvince, selectedProvince]);

  const option = useMemo(() => {
    if (!geoJson) return null;
    return buildOption({ geoJson, data, total, isSmall, highlightProvince: selectedProvince ?? undefined });
  }, [data, geoJson, isSmall, selectedProvince, total]);

  const handleMapClick = useCallback((params: { name?: string }) => {
    if (params.name) setSelectedProvince(params.name);
  }, []);

  const handleMapMouseOver = useCallback((params: { name?: string }) => {
    if (params.name) setHoveredProvince(params.name);
  }, []);

  const handleMapMouseOut = useCallback(() => {
    setHoveredProvince(null);
  }, []);

  return (
    <PanelFrame className={`map-panel flex h-full flex-col p-2.5 2xl:p-3 ${className}`}>
      <div className={`${panelStyles.compactTitleBar} justify-between gap-3`}>
        <div className="flex min-w-0 items-center gap-2">
          <MapPinned className="h-5 w-5 shrink-0 text-jade" />
          <h2 className="truncate font-display text-xl font-semibold tracking-normal text-gold lg:text-xl 2xl:text-2xl">
            中国传统民居省级分布
          </h2>
        </div>
        <div className="hidden min-w-0 items-center gap-2 text-xs text-teal-100/60 sm:flex">
          <span className="h-2 w-16 rounded bg-gradient-to-r from-[#0b3a3f] via-jade to-[#d8a84e]" />
          <span className="truncate">省级热力</span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative h-[340px] min-h-0 min-w-0 flex-1 overflow-hidden rounded-md border border-jade/15 bg-[radial-gradient(circle_at_center,rgba(35,214,199,0.14),transparent_62%)] sm:h-[400px] lg:h-auto"
      >
        <div className="map-grid absolute inset-0" />
        <div className="radar-rings absolute inset-0" />
        <div className="map-mountain-lines absolute inset-x-0 bottom-0 h-28" />

        {status === 'loading' ? (
          <div className="absolute inset-0 grid place-items-center text-sm text-teal-50/72">中国地图加载中...</div>
        ) : status === 'ready' && option ? (
          <ReactECharts
            ref={(instance) => {
              chartRef.current = instance as ReactEChartsRef | null;
            }}
            option={option}
            onEvents={{ click: handleMapClick, mouseover: handleMapMouseOver, mouseout: handleMapMouseOut }}
            notMerge
            lazyUpdate
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          <MapFallback data={data} total={total} failure={failure} />
        )}

        {status === 'ready' ? (
          <MapInfoCard highlighted={highlighted} dataCount={data.length} total={total} />
        ) : null}

        {/*
          <div className="absolute right-3 top-1/2 hidden min-w-0 -translate-y-1/2 rounded-lg border border-[#d8a84e]/40 bg-[#061b1f]/80 px-3 py-2.5 shadow-[0_0_24px_rgba(25,211,197,0.16)] md:block">
            <div className="font-display text-xl font-semibold text-gold 2xl:text-2xl">{highlighted!.province}</div>
            <div className="mt-2 grid grid-cols-[auto_auto] gap-x-3 gap-y-1.5 text-xs 2xl:text-sm">
              <span className="text-teal-100/65">样本数</span>
              <span className="text-right text-lg text-jade">{highlighted!.value}</span>
              <span className="text-teal-100/65">占全国</span>
              <span className="text-right text-lg text-jade">{total ? ((highlighted!.value / total) * 100).toFixed(2) : '0.00'}%</span>
            </div>
            <BarChart3 className="mt-2 h-5 w-5 text-jade" />
          </div>
        */}

        <div className="absolute bottom-3 right-4 h-16 w-20 rounded border border-gold/35 bg-ink/65 p-1.5 2xl:h-20 2xl:w-24 2xl:p-2">
          <div className="h-full w-full rounded-sm border border-jade/20 bg-[radial-gradient(circle_at_30%_40%,rgba(35,214,199,0.5)_1px,transparent_2px),radial-gradient(circle_at_70%_70%,rgba(216,168,78,0.4)_1px,transparent_2px)] bg-[length:18px_18px]" />
          <div className="mt-1 text-center text-xs text-teal-100/70">南海诸岛</div>
        </div>
      </div>
    </PanelFrame>
  );
}

function MapInfoCard({
  highlighted,
  dataCount,
  total,
}: {
  highlighted: ProvinceStat | null;
  dataCount: number;
  total: number;
}) {
  return (
    <div className="absolute right-3 top-1/2 hidden min-w-0 -translate-y-1/2 rounded-lg border border-[#d8a84e]/40 bg-[#061b1f]/80 px-3 py-2.5 shadow-[0_0_24px_rgba(25,211,197,0.16)] md:block">
      {highlighted ? (
        <>
          <div className="font-display text-xl font-semibold text-gold 2xl:text-2xl">{highlighted.province}</div>
          <div className="mt-2 grid grid-cols-[auto_auto] gap-x-3 gap-y-1.5 text-xs 2xl:text-sm">
            <span className="text-teal-100/65">样本数</span>
            <span className="text-right text-lg text-jade">{highlighted.value}</span>
            <span className="text-teal-100/65">占全国</span>
            <span className="text-right text-lg text-jade">
              {total ? ((highlighted.value / total) * 100).toFixed(2) : '0.00'}%
            </span>
          </div>
        </>
      ) : (
        <>
          <div className="font-display text-xl font-semibold text-gold 2xl:text-2xl">全国省级分布</div>
          <div className="mt-2 grid grid-cols-[auto_auto] gap-x-3 gap-y-1.5 text-xs 2xl:text-sm">
            <span className="text-teal-100/65">覆盖省级单元</span>
            <span className="text-right text-lg text-jade">{dataCount}</span>
            <span className="text-teal-100/65">样本总数</span>
            <span className="text-right text-lg text-jade">{total.toLocaleString()}</span>
          </div>
        </>
      )}
      <BarChart3 className="mt-2 h-5 w-5 text-jade" />
    </div>
  );
}

function MapFallback({
  data,
  total,
  failure,
}: {
  data: ProvinceStat[];
  total: number;
  failure: Extract<ChinaMapRegisterResult, { ok: false }> | null;
}) {
  const topItems = [...data].sort((a, b) => b.value - a.value).slice(0, 12);
  const max = Math.max(1, ...topItems.map((item) => item.value));
  const message =
    failure?.message ??
    '未找到 public/maps/china.json，请放入中国地图 GeoJSON 文件。';

  return (
    <div className="absolute inset-0 flex min-w-0 flex-col justify-center gap-4 p-4 sm:p-6">
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {topItems.map((item) => {
          const percent = total ? ((item.value / total) * 100).toFixed(2) : '0.00';
          return (
            <article key={item.province} className="min-w-0 rounded-md border border-jade/20 bg-ink/78 p-3 shadow-[0_0_18px_rgba(25,211,197,0.08)]">
              <div className="truncate font-display text-lg text-gold">{item.province}</div>
              <div className="mt-2 text-2xl font-semibold text-teal-50">{item.value}</div>
              <div className="mt-1 text-xs text-teal-100/68">占比 {percent}%</div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-white/10">
                <div
                  className="h-full rounded bg-gradient-to-r from-jade to-[#d8a84e]"
                  style={{ width: `${Math.max(8, (item.value / max) * 100)}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>
      <div className="rounded-md border border-[#d8a84e]/30 bg-[#061b1f]/78 px-3 py-2 text-sm text-[#f4e7c5]">
        <div className="font-semibold">{failure?.reason ?? 'FETCH_FAILED'}</div>
        <div className="mt-1">{message}</div>
        <div className="mt-1 text-xs text-teal-100/62">当前显示省份分布示意图，地图文件有效后将自动切换为中国省级热力地图。</div>
      </div>
    </div>
  );
}
