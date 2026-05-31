import type { EChartsOption } from 'echarts';
import type { LucideIcon } from 'lucide-react';

export type TabKey = 'overview' | 'region' | 'environment' | 'lineage' | 'search';

export type StatCardData = {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone: 'jade' | 'sky' | 'gold' | 'emerald';
};

export type ChartBlock = {
  title: string;
  subtitle?: string;
  option: EChartsOption;
};

export type OverviewRow = {
  region: string;
  province: string;
  sample_count: number;
  village_count: number;
  residence_type_count: number;
  has_image_count: number;
  has_description_count: number;
  longitude: string;
  latitude: string;
  point_name: string;
};

export type RegionalRow = {
  analysis_dimension: string;
  region: string;
  province: string;
  value: string;
  count: number;
  ratio: number;
};

export type EnvironmentRow = {
  terrain_type: string;
  near_water: string;
  backed_by_mountain: string;
  main_material: string;
  roof_type: string;
  layout_type: string;
  residence_type: string;
  count: number;
  valid_sample_flag: string;
};

export type CaseRow = {
  village_name: string;
  province: string;
  city: string;
  county: string;
  residence_type: string;
  roof_type: string;
  main_material: string;
  layout_type: string;
  raw_description: string;
  image_url: string;
  source_url: string;
  case_tag_1: string;
  case_tag_2: string;
  case_tag_3: string;
};
