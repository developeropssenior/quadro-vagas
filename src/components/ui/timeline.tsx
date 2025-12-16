/**
 * Componente Timeline conforme SDS PRD PARTE 6
 * Timeline para rastreabilidade/auditoria
 */

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type TimelineStatus = 'completed' | 'pending' | 'future';

export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description?: string;
  status: TimelineStatus;
  tags?: string[];
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const statusStyles = {
  completed: {
    marker: 'bg-[#28A745] border-[#FFFFFF] shadow-[0_0_0_2px_#28A745]',
    line: 'bg-[#E0E0E0]',
  },
  pending: {
    marker: 'bg-transparent border-3 border-[#FFC107]',
    line: 'bg-[#E0E0E0]',
  },
  future: {
    marker: 'bg-transparent border-3 border-[#E0E0E0]',
    line: 'bg-[#E0E0E0]',
  },
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <div className={cn('relative py-5 pl-10', className)}>
      {/* Vertical line */}
      <div className="absolute left-[22px] top-6 bottom-6 w-0.5 bg-[#E0E0E0]" />

      {items.map((item, index) => {
        const style = statusStyles[item.status];
        const isLast = index === items.length - 1;

        return (
          <div key={item.id} className="relative mb-5 last:mb-0">
            {/* Marker */}
            <div
              className={cn(
                'absolute left-[-40px] top-0 w-6 h-6 rounded-full border-3',
                style.marker,
                'flex items-center justify-center z-10'
              )}
            >
              {item.status === 'completed' && (
                <span className="text-white text-xs font-bold">●</span>
              )}
              {item.status === 'pending' && (
                <span className="text-[#FFC107] text-xs font-bold">◯</span>
              )}
            </div>

            {/* Content */}
            <div className="pl-4">
              {/* Date */}
              <div className="text-xs text-[#999999] mb-1">{item.date}</div>

              {/* Title */}
              <div className="text-sm font-semibold text-[#333333] mb-1">
                {item.title}
              </div>

              {/* Description */}
              {item.description && (
                <div className="text-sm text-[#666666] mb-2">{item.description}</div>
              )}

              {/* Tags */}
              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {item.tags.map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="px-2 py-0.5 text-xs bg-[#F8F9FA] text-[#333333] rounded border border-[#E0E0E0]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

