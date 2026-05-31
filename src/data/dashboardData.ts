import {
  BarChart3,
  Database,
  Image,
  Landmark,
  Layers3,
  MapPinned,
  Search,
  Timer,
} from 'lucide-react';
import type { EChartsOption } from 'echarts';
import derivedJson from '../../json数据/中国传统民居可视化派生表.json';
import mainJson from '../../json数据/中国传统民居分析主表.json';
import rawJson from '../../json数据/中国传统民居完整批次原始名单.json';
import type { CaseRow, EnvironmentRow, OverviewRow, RegionalRow, StatCardData, TabKey } from '../types';
import { getProvinceFullName } from '../utils/provinceName';

type SheetMap = Record<string, unknown[]>;

const sheets = (derivedJson as { sheets: SheetMap }).sheets;
const mainRows = (mainJson as { data: Array<{ province: string }> }).data;

function findSheet<T>(requiredKeys: string[]): T[] {
  return Object.values(sheets).find((rows) => {
    const first = rows[0] as Record<string, unknown> | undefined;
    return Boolean(first && requiredKeys.every((key) => key in first));
  }) as T[];
}

function provinceToRegion(province: string) {
  const fullName = getProvinceFullName(province);
  if (['北京市', '天津市', '河北省', '山西省', '内蒙古自治区'].includes(fullName)) return '华北';
  if (['辽宁省', '吉林省', '黑龙江省'].includes(fullName)) return '东北';
  if (['上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省'].includes(fullName)) return '华东';
  if (['河南省', '湖北省', '湖南省'].includes(fullName)) return '华中';
  if (['广东省', '广西壮族自治区', '海南省', '香港特别行政区', '澳门特别行政区', '台湾省'].includes(fullName)) return '华南';
  if (['重庆市', '四川省', '贵州省', '云南省', '西藏自治区'].includes(fullName)) return '西南';
  return '西北';
}

function buildOverviewRows(): OverviewRow[] {
  const sheet = findSheet<OverviewRow>(['region', 'province', 'sample_count']);
  if (sheet?.length) return sheet;

  const provinceMap = new Map<string, number>();
  for (const row of mainRows) {
    const province = getProvinceFullName(row.province);
    provinceMap.set(province, (provinceMap.get(province) ?? 0) + 1);
  }

  return [...provinceMap.entries()].map(([province, count]) => ({
    region: provinceToRegion(province),
    province,
    sample_count: count,
    village_count: count,
    residence_type_count: 0,
    has_image_count: 0,
    has_description_count: 0,
    longitude: '',
    latitude: '',
    point_name: province,
  }));
}

export const overviewRows = buildOverviewRows();
export const regionalRows = findSheet<RegionalRow>(['analysis_dimension', 'region', 'province', 'value']);
export const environmentRows = findSheet<EnvironmentRow>(['terrain_type', 'near_water', 'backed_by_mountain']);
export const caseRows = findSheet<CaseRow>(['village_name', 'province', 'raw_description', 'source_url']);
export const rawSummary = (rawJson as { summary: Array<{ batch: string; crawled_count: number }> }).summary;

export const tabs: Array<{ key: TabKey; label: string; description: string; icon: typeof BarChart3 }> = [
  { key: 'overview', label: '观居览势', description: '样本空间分布与总体格局', icon: MapPinned },
  { key: 'region', label: '因域见形', description: '地域差异中的类型、屋顶、材料与布局', icon: BarChart3 },
  { key: 'environment', label: '因境释居', description: '山水地势与营造方式的关联', icon: Layers3 },
  { key: 'lineage', label: '地域成章', description: '地域营造谱系与关键变量', icon: Landmark },
  { key: 'search', label: '居境寻踪', description: '样本检索、溯源与细读', icon: Search },
];

export const statCards: StatCardData[] = [
  { label: '传统民居样本', value: '8155', caption: '六批次完整名单', icon: Landmark, tone: 'jade' },
  { label: '省级统计', value: '32', caption: '含自治区与直辖市', icon: MapPinned, tone: 'sky' },
  { label: '收录批次', value: '6', caption: '第一批至第六批', icon: Layers3, tone: 'gold' },
  { label: '有效图文样本', value: '2077', caption: '可进入案例细读', icon: Image, tone: 'emerald' },
];

export const headerFacts = [
  { label: '数据样本', value: '8155', icon: Database },
  { label: '时间范围', value: '1911年以前', icon: Timer },
  { label: '数据来源', value: '传统村落名录与特征清洗', icon: Layers3 },
];

export const topProvinces = [...overviewRows].sort((a, b) => b.sample_count - a.sample_count).slice(0, 10);
export const totalSamples = overviewRows.reduce((sum, row) => sum + row.sample_count, 0);

export const provinceStats = Object.values(
  overviewRows.reduce<Record<string, { province: string; value: number }>>((acc, row) => {
    const province = getProvinceFullName(row.province);
    acc[province] ??= { province, value: 0 };
    acc[province].value += row.sample_count;
    return acc;
  }, {}),
);

export const regionTotals = Object.values(
  overviewRows.reduce<Record<string, { region: string; count: number }>>((acc, row) => {
    acc[row.region] ??= { region: row.region, count: 0 };
    acc[row.region].count += row.sample_count;
    return acc;
  }, {}),
).sort((a, b) => b.count - a.count);

const regionOrder = ['华东', '华中', '华南', '西南', '华北', '西北', '东北'];

export const regionShareRows = [...regionTotals].sort((a, b) => {
  const ia = regionOrder.indexOf(a.region);
  const ib = regionOrder.indexOf(b.region);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
});

function getDimensionRows(dimension: string) {
  return regionalRows.filter((row) => row.analysis_dimension === dimension && row.value !== '未明确');
}

function aggregateDimension(dimension: string, limit = 8) {
  const totals = new Map<string, number>();
  for (const row of getDimensionRows(dimension)) {
    totals.set(row.value, (totals.get(row.value) ?? 0) + row.count);
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

const chartPalette = ['#31d6c7', '#f5c76f', '#75c77e', '#58a6e7', '#dd7f4f', '#a66ae8', '#e3e0a3'];

export function batchOption(): EChartsOption {
  const total = rawSummary.reduce((sum, row) => sum + row.crawled_count, 0);
  return {
    tooltip: { trigger: 'item' },
    legend: { show: false },
    color: ['#31d6c7', '#4aa3ff', '#f6c873', '#e87542', '#a66ae8', '#75c77e'],
    graphic: [
      {
        type: 'text',
        left: 'center',
        top: '45%',
        style: {
          text: `${total}\n总样本数`,
          fill: '#dffdf5',
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 30,
          align: 'center',
          fontFamily: 'KaiTi, STKaiti, serif',
        },
      },
    ],
    series: [
      {
        name: '批次样本',
        type: 'pie',
        radius: ['38%', '62%'],
        center: ['50%', '54%'],
        avoidLabelOverlap: true,
        padAngle: 2,
        label: {
          color: '#f8dfaa',
          fontSize: 11,
          lineHeight: 15,
          formatter: '{b}\n{c}\n{d}%',
        },
        labelLine: {
          length: 10,
          length2: 10,
          lineStyle: { color: 'rgba(246,200,115,0.65)' },
        },
        data: rawSummary.map((row) => ({ name: row.batch, value: row.crawled_count })),
      },
    ],
  };
}

export function provinceTopOption(): EChartsOption {
  const provinces = topProvinces.map((row, index) => `${index + 1}  ${row.province}`);
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    color: ['#31d6c7'],
    legend: {
      top: 0,
      right: 6,
      itemWidth: 18,
      itemHeight: 8,
      textStyle: { color: '#dffdf5', fontSize: 11 },
    },
    grid: { top: 34, right: 42, bottom: 24, left: 18, containLabel: true },
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: 'rgba(216,239,233,0.62)', fontSize: 10 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.07)' } },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: provinces,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        color: '#dffdf5',
        fontSize: 11,
        formatter: (value: string) => {
          const [rank, ...name] = value.split('  ');
          const province = name.join('  ');
          const displayName = province.length > 4 ? `${province.slice(0, 4)}…` : province;
          return `{rank|${rank}} {name|${displayName}}`;
        },
        rich: {
          rank: {
            width: 20,
            height: 18,
            borderRadius: 9,
            align: 'center',
            color: '#031719',
            backgroundColor: '#f6c873',
            fontSize: 10,
            fontWeight: 700,
          },
          name: { color: '#dffdf5', fontSize: 11, width: 76, align: 'left' },
        },
      },
    },
    series: [
      {
        name: '样本数',
        type: 'bar',
        data: topProvinces.map((row) => row.sample_count),
        barWidth: 10,
        label: {
          show: true,
          position: 'right',
          color: '#f8dfaa',
          fontSize: 11,
          formatter: '{c}',
        },
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#1f8e8b' },
              { offset: 1, color: '#f6c873' },
            ],
          },
        },
      },
    ],
  };
}

export function regionOption(): EChartsOption {
  return {
    tooltip: { trigger: 'axis' },
    color: ['#31d6c7'],
    xAxis: {
      type: 'category',
      data: regionTotals.map((row) => row.region),
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.18)' } },
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: [
      {
        name: '样本数',
        type: 'bar',
        data: regionTotals.map((row) => row.count),
        barWidth: '42%',
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 1,
            x2: 0,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#0b6f72' },
              { offset: 1, color: '#f6c873' },
            ],
          },
        },
      },
    ],
  };
}

export function dimensionStackOption(): EChartsOption {
  const dimensions = [
    { key: 'residence_type', label: '民居类型' },
    { key: 'roof_type', label: '屋顶类型' },
    { key: 'main_material', label: '主要材料' },
    { key: 'layout_type', label: '布局类型' },
  ];
  const series = dimensions.map((dimension) => ({
    name: dimension.label,
    type: 'bar' as const,
    emphasis: { focus: 'series' as const },
    data: regionTotals.map((region) =>
      regionalRows
        .filter((row) => row.analysis_dimension === dimension.key && row.region === region.region && row.value !== '未明确')
        .reduce((sum, row) => sum + row.count, 0),
    ),
  }));

  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {},
    color: chartPalette,
    xAxis: { type: 'category', data: regionTotals.map((row) => row.region) },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series,
  };
}

export function typeRadarOption(): EChartsOption {
  const values = aggregateDimension('residence_type', 6);
  return {
    tooltip: {},
    color: ['#31d6c7', '#f6c873'],
    radar: {
      indicator: values.map(([name, value]) => ({ name, max: Math.max(value, 800) })),
      axisName: { color: '#d8efe9', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.16)' } },
      splitArea: { areaStyle: { color: ['rgba(35,214,199,0.04)', 'rgba(246,200,115,0.04)'] } },
    },
    series: [
      {
        name: '类型画像',
        type: 'radar',
        areaStyle: { color: 'rgba(35,214,199,0.22)' },
        data: [{ value: values.map((item) => item[1]), name: '样本数' }],
      },
    ],
  };
}

export function environmentPieOption(): EChartsOption {
  const totals = new Map<string, number>();
  for (const row of environmentRows) {
    if (row.valid_sample_flag === '是' && row.terrain_type !== '未明确') {
      totals.set(row.terrain_type, (totals.get(row.terrain_type) ?? 0) + row.count);
    }
  }
  return {
    tooltip: { trigger: 'item' },
    legend: {},
    color: chartPalette,
    series: [
      {
        name: '地形样本',
        type: 'pie',
        radius: ['38%', '70%'],
        data: [...totals.entries()].map(([name, value]) => ({ name, value })),
        label: { color: '#f8dfaa', formatter: '{b}\n{d}%' },
      },
    ],
  };
}

export function environmentSankeyOption(): EChartsOption {
  const terrain = aggregateEnv('terrain_type', 4);
  const material = aggregateEnv('main_material', 5);
  const roof = aggregateEnv('roof_type', 5);
  const layout = aggregateEnv('layout_type', 5);
  const nodes = [...terrain, ...material, ...roof, ...layout].map(([name]) => ({ name }));
  const links: Array<{ source: string; target: string; value: number }> = [];
  const sets = [
    ['terrain_type', terrain, 'main_material', material],
    ['main_material', material, 'roof_type', roof],
    ['roof_type', roof, 'layout_type', layout],
  ] as const;

  for (const [sourceKey, sourceValues, targetKey, targetValues] of sets) {
    for (const [source] of sourceValues) {
      for (const [target] of targetValues) {
        const value = environmentRows
          .filter((row) => row.valid_sample_flag === '是' && row[sourceKey] === source && row[targetKey] === target)
          .reduce((sum, row) => sum + row.count, 0);
        if (value > 0) links.push({ source, target, value });
      }
    }
  }

  return {
    tooltip: { trigger: 'item' },
    color: chartPalette,
    series: [
      {
        type: 'sankey',
        data: nodes,
        links,
        nodeWidth: 14,
        nodeGap: 10,
        lineStyle: { color: 'gradient', curveness: 0.48, opacity: 0.42 },
        label: { color: '#f7e0b5', fontSize: 11 },
        emphasis: { focus: 'adjacency' },
      },
    ],
  };
}

function aggregateEnv(key: keyof EnvironmentRow, limit: number) {
  const totals = new Map<string, number>();
  for (const row of environmentRows) {
    const value = String(row[key]);
    if (row.valid_sample_flag === '是' && value !== '未明确') {
      totals.set(value, (totals.get(value) ?? 0) + row.count);
    }
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

export function lineageOption(): EChartsOption {
  const categories = ['北方平原', '江南水乡', '西南山地', '闽粤围合', '黄土窑居', '青藏/西北石构'];
  return {
    tooltip: { trigger: 'axis' },
    legend: {},
    color: ['#31d6c7', '#f6c873', '#a66ae8'],
    xAxis: { type: 'category', data: ['先秦', '秦汉', '隋唐', '宋元', '明清', '近代'] },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: categories.slice(0, 5).map((name, index) => ({
      name,
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.08 },
      data: [20, 70, 180, 330, 520, 420].map((value) => Math.round(value * (0.45 + index * 0.12))),
    })),
  };
}

export function materialOption(): EChartsOption {
  const data = aggregateDimension('main_material', 8);
  return {
    tooltip: { trigger: 'axis' },
    color: ['#f6c873'],
    xAxis: { type: 'category', data: data.map(([name]) => name) },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } } },
    series: [{ name: '材料样本', type: 'bar', data: data.map(([, value]) => value), barWidth: '48%' }],
  };
}

export const featuredCases = caseRows
  .filter((item) => item.raw_description && item.residence_type !== '未明确')
  .slice(0, 12);
