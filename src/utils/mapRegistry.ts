import * as echarts from 'echarts';

export type ChinaGeoJsonFeature = {
  type: 'Feature';
  properties?: {
    name?: string;
    fullname?: string;
    [key: string]: unknown;
  };
  geometry?: unknown;
};

export type ChinaGeoJson = {
  type: 'FeatureCollection';
  features: ChinaGeoJsonFeature[];
};

export type ChinaMapRegisterResult =
  | { ok: true; geoJson: ChinaGeoJson }
  | { ok: false; reason: 'FETCH_FAILED' | 'EMPTY_GEOJSON' | 'INVALID_GEOJSON'; message: string };

let registered = false;
let cachedGeoJson: ChinaGeoJson | null = null;

function validateChinaGeoJson(geoJson: unknown): ChinaMapRegisterResult {
  if (!geoJson || typeof geoJson !== 'object') {
    return { ok: false, reason: 'INVALID_GEOJSON', message: '当前 china.json 格式不符合 FeatureCollection，请检查地图文件。' };
  }

  const candidate = geoJson as Partial<ChinaGeoJson>;
  if (candidate.type !== 'FeatureCollection' || !Array.isArray(candidate.features)) {
    return { ok: false, reason: 'INVALID_GEOJSON', message: '当前 china.json 格式不符合 FeatureCollection，请检查地图文件。' };
  }

  if (candidate.features.length === 0) {
    return { ok: false, reason: 'EMPTY_GEOJSON', message: '当前 china.json 是空地图文件，请下载有效 GeoJSON 后覆盖。' };
  }

  const hasName = candidate.features.some((feature) => {
    const properties = feature?.properties;
    return Boolean(properties?.name || properties?.fullname);
  });

  if (!hasName) {
    return { ok: false, reason: 'INVALID_GEOJSON', message: '当前 china.json 缺少省份名称字段，请检查 properties.name 或 properties.fullname。' };
  }

  return { ok: true, geoJson: candidate as ChinaGeoJson };
}

export async function loadChinaGeoJson(): Promise<ChinaMapRegisterResult> {
  if (cachedGeoJson) return { ok: true, geoJson: cachedGeoJson };

  try {
    const res = await fetch('/maps/china.json');
    if (!res.ok) {
      return { ok: false, reason: 'FETCH_FAILED', message: '未找到 public/maps/china.json，请放入中国地图 GeoJSON 文件。' };
    }

    const geoJson = await res.json();
    const result = validateChinaGeoJson(geoJson);
    if (result.ok) cachedGeoJson = result.geoJson;
    return result;
  } catch (error) {
    console.warn('China map geojson load failed:', error);
    return { ok: false, reason: 'FETCH_FAILED', message: '未找到 public/maps/china.json，请放入中国地图 GeoJSON 文件。' };
  }
}

export async function registerChinaMap(): Promise<ChinaMapRegisterResult> {
  if (registered && cachedGeoJson) return { ok: true, geoJson: cachedGeoJson };

  const result = await loadChinaGeoJson();
  if (!result.ok) return result;

  echarts.registerMap('china', result.geoJson as Parameters<typeof echarts.registerMap>[1]);
  registered = true;
  return result;
}
