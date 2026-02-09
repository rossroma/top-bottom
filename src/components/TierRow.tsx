'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { RankingItem, TierId } from '@/lib/types';
import { RankItem } from './RankItem';

interface Props {
  id: TierId | 'unranked';
  label: string;
  bgColor?: string;
  textColor?: string;
  items: RankingItem[];
  variant?: 'row' | 'column';
}

export const TierRow: React.FC<Props> = ({ id, label, bgColor, textColor, items, variant = 'row' }) => {
  const { setNodeRef } = useDroppable({ id });

  if (variant === 'column') {
    return (
      <div
        ref={setNodeRef}
        className="flex flex-col items-center gap-1.5 p-2 h-full"
      >
        <SortableContext
          id={id}
          items={items.map((i) => i.id)}
          strategy={horizontalListSortingStrategy}
        >
          {items.map((item) => (
            <div key={item.id} className="shrink-0">
              <RankItem item={item} size="small" />
            </div>
          ))}
        </SortableContext>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 min-w-0 border-b border-gray-300 dark:border-gray-700 last:border-b-0 bg-gray-100 dark:bg-[#1a1a1a] overflow-hidden transition-colors duration-200">
      <div
        className="w-24 md:w-32 flex items-center justify-center font-black text-center px-2 shrink-0 text-xl md:text-2xl"
        style={{ backgroundColor: bgColor || '#374151', color: textColor || '#ffffff' }}
      >
        {label}
      </div>
      <div
        ref={setNodeRef}
        className="flex-1 flex items-center gap-2 p-2 overflow-x-auto overflow-y-hidden"
      >
        <SortableContext
          id={id}
          items={items.map((i) => i.id)}
          strategy={horizontalListSortingStrategy}
        >
          {items.map((item) => (
            <div key={item.id} className="shrink-0">
              <RankItem key={item.id} item={item} />
            </div>
          ))}
        </SortableContext>
      </div>
    </div>
  );
};
