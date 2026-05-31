import { useEffect, useMemo, useRef, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import type { ECharts, EChartsOption } from 'echarts';

type ReactEChartsRef = {
  getEchartsInstance: () => ECharts;
};

type ResponsiveChartProps = {
  option: EChartsOption;
  className?: string;
};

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

function normalizeAxis(axis: unknown, isSmall: boolean) {
  if (!axis) return axis;
  const axes = Array.isArray(axis) ? axis : [axis];
  const normalized = axes.map((item) => ({
    ...(item as Record<string, unknown>),
    axisLabel: {
      ...(item as { axisLabel?: Record<string, unknown> }).axisLabel,
      fontSize: isSmall ? 10 : 12,
      rotate: isSmall ? 28 : ((item as { axisLabel?: { rotate?: number } }).axisLabel?.rotate ?? 0),
      hideOverlap: true,
    },
  }));
  return Array.isArray(axis) ? normalized : normalized[0];
}

function withResponsiveChartDefaults(option: EChartsOption, isSmall: boolean): EChartsOption {
  const source = option as Record<string, unknown>;
  return {
    ...option,
    grid: {
      top: isSmall ? 34 : 44,
      left: isSmall ? 8 : 16,
      right: isSmall ? 8 : 20,
      bottom: isSmall ? 58 : 34,
      containLabel: true,
      ...((source.grid as Record<string, unknown>) ?? {}),
    },
    legend: {
      type: 'scroll',
      top: isSmall ? undefined : 4,
      bottom: isSmall ? 0 : undefined,
      left: 'center',
      textStyle: { color: '#d8efe9', fontSize: isSmall ? 10 : 12 },
      ...((source.legend as Record<string, unknown>) ?? {}),
    },
    xAxis: normalizeAxis(source.xAxis, isSmall) as EChartsOption['xAxis'],
    yAxis: normalizeAxis(source.yAxis, isSmall) as EChartsOption['yAxis'],
    textStyle: {
      color: '#d8efe9',
      fontFamily: 'Inter, system-ui, sans-serif',
      ...((source.textStyle as Record<string, unknown>) ?? {}),
    },
  };
}

export default function ResponsiveChart({ option, className = '' }: ResponsiveChartProps) {
  const chartRef = useRef<ReactEChartsRef | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isSmall = useIsSmallScreen();
  const responsiveOption = useMemo(() => withResponsiveChartDefaults(option, isSmall), [option, isSmall]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const resize = () => {
      chartRef.current?.getEchartsInstance().resize();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container.parentElement ?? container);
    observer.observe(container);
    resize();

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`min-w-0 ${className}`} style={{ width: '100%', height: '100%' }}>
      <ReactECharts
        ref={(instance) => {
          chartRef.current = instance as ReactEChartsRef | null;
        }}
        option={responsiveOption}
        notMerge
        lazyUpdate
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}
