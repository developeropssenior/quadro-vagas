/**
 * Componente Progressbar conforme SDS PRD PARTE 6
 * Barra de progresso com altura 4px ou 8px, background #E0E0E0
 */

import { cn } from '@/lib/utils';

export interface ProgressbarProps {
  value: number; // 0-100
  max?: number;
  height?: 4 | 8;
  showLabel?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const colorMap = {
  primary: '#1E90FF',
  success: '#28A745',
  warning: '#FFC107',
  danger: '#DC3545',
  info: '#17A2B8',
};

export function Progressbar({
  value,
  max = 100,
  height = 8,
  showLabel = false,
  color = 'primary',
  className,
}: ProgressbarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const progressColor = colorMap[color];

  return (
    <div className={cn('relative w-full', className)}>
      <div
        className="w-full bg-[#E0E0E0] rounded overflow-hidden"
        style={{ height: `${height}px` }}
      >
        <div
          className="h-full transition-all duration-300 ease-out rounded"
          style={{
            width: `${percentage}%`,
            backgroundColor: progressColor,
          }}
        >
          {showLabel && height >= 8 && (
            <div
              className="h-full flex items-center justify-center text-white text-xs font-semibold"
              style={{ color: '#FFFFFF' }}
            >
              {Math.round(percentage)}%
            </div>
          )}
        </div>
      </div>
      {showLabel && height < 8 && (
        <div className="mt-1 text-xs text-[#999999] text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
}

