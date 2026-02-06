'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RankingItem } from '@/lib/types';

interface Props {
  item: RankingItem;
  size?: 'normal' | 'small';
}

export const RankItem: React.FC<Props> = ({ item, size = 'normal' }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 1,
  };

  // 排序区图片高度 = (屏幕高度 - Header约44px) / 5行 - 行内padding(16px)
  // 待排区使用同样尺寸保持一致
  const sizeClass = 'h-[calc((100vh-44px)/5-16px)] aspect-square';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`relative ${sizeClass} bg-white border border-gray-200 rounded overflow-hidden cursor-grab active:cursor-grabbing group shadow-sm hover:shadow-md transition-shadow`}
    >
      <img
        src={item.imageUrl}
        alt="Ranked Item"
        className="w-full h-full object-cover pointer-events-none"
      />
    </div>
  );
};
