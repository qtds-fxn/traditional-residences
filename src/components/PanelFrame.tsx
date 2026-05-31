import type { ReactNode } from 'react';
import { panelStyles } from '../styles/dashboardTheme';

type PanelFrameProps = {
  children: ReactNode;
  className?: string;
};

export default function PanelFrame({ children, className = '' }: PanelFrameProps) {
  return <section className={`${panelStyles.frame} ${className}`}>{children}</section>;
}

