import { Filter, Layers3, MapPinned, SlidersHorizontal } from 'lucide-react';

const controls = [
  { label: '区域', value: '全部区域', icon: MapPinned },
  { label: '批次', value: '全部批次', icon: Layers3 },
  { label: '特征维度', value: '类型 × 屋顶 × 材料 × 布局', icon: SlidersHorizontal },
];

export default function FilterBar() {
  return (
    <section className="panel-frame min-w-0 rounded-lg p-3 sm:p-4">
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
        {controls.map((control) => {
          const Icon = control.icon;
          return (
            <button
              key={control.label}
              type="button"
              className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-jade/25 bg-ink/60 px-3 py-2 text-left transition hover:border-jade/60"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-jade" />
                <span className="shrink-0 text-xs text-teal-100/60">{control.label}</span>
                <span className="truncate text-sm text-teal-50">{control.value}</span>
              </span>
              <Filter className="h-4 w-4 shrink-0 text-gold" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
