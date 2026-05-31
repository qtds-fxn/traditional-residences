export const chartTheme = {
  tooltipBackground: 'rgba(6, 27, 31, 0.92)',
  tooltipBorder: 'rgba(216, 168, 78, 0.6)',
  textGold: '#f4e7c5',
  heatRange: ['#0b3a3f', '#15756f', '#19d3c5', '#d8a84e'],
  regionProgress: 'h-full rounded bg-gradient-to-r from-jade to-gold shadow-[0_0_14px_rgba(35,214,199,0.24)]',
};

export const panelStyles = {
  frame: 'panel-frame min-h-0 min-w-0 rounded-lg',
  chartFrame: 'panel-frame min-h-0 min-w-0 rounded-lg p-3 sm:p-4',
  titleBar: 'mb-2 flex min-w-0 items-start gap-2 border-b border-gold/20 pb-2 2xl:mb-3',
  compactTitleBar: 'mb-2 flex min-w-0 items-center gap-2 border-b border-gold/20 pb-1.5',
  title: 'truncate font-display text-lg font-semibold tracking-normal text-gold sm:text-xl lg:text-xl 2xl:text-2xl',
  subtitle: 'mt-1 text-xs leading-relaxed text-teal-100/65 sm:text-sm',
  chartBody: 'h-[260px] min-w-0 sm:h-[320px] lg:h-[380px]',
};

export const statToneStyles = {
  jade: 'text-jade bg-jade/15 shadow-[0_0_26px_rgba(35,214,199,0.18)]',
  sky: 'text-sky-300 bg-sky-400/15 shadow-[0_0_26px_rgba(56,189,248,0.16)]',
  gold: 'text-gold bg-gold/18 shadow-[0_0_26px_rgba(246,200,115,0.18)]',
  emerald: 'text-emerald-300 bg-emerald-400/15 shadow-[0_0_26px_rgba(52,211,153,0.16)]',
} as const;

