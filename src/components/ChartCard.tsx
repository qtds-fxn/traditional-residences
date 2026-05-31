import type { EChartsOption } from 'echarts';
import { BarChart3 } from 'lucide-react';
import PanelFrame from './PanelFrame';
import ResponsiveChart from './ResponsiveChart';
import { panelStyles } from '../styles/dashboardTheme';

type ChartCardProps = {
  title: string;
  subtitle?: string;
  option: EChartsOption;
  className?: string;
  chartClassName?: string;
};

export default function ChartCard({ title, subtitle, option, className = '', chartClassName = '' }: ChartCardProps) {
  return (
    <PanelFrame className={`p-3 sm:p-4 ${className}`}>
      <div className={panelStyles.titleBar}>
        <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-jade" />
        <div className="min-w-0">
          <h2 className={panelStyles.title}>{title}</h2>
          {subtitle ? <p className={panelStyles.subtitle}>{subtitle}</p> : null}
        </div>
      </div>
      <div className={`${panelStyles.chartBody} ${chartClassName}`}>
        <ResponsiveChart option={option} />
      </div>
    </PanelFrame>
  );
}
