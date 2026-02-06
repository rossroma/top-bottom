'use client';

import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { RankingItem, RankingState, TIERS, TierId } from '@/lib/types';
import { TierRow } from './TierRow';
import { RankItem } from './RankItem';
import { ImageUploader } from './ImageUploader';

export default function RankingBoard() {
  const [state, setState] = useState<RankingState>({
    title: '',
    tiers: {
      hang: [],
      top: [],
      superior: [],
      npc: [],
      la: [],
      unranked: [],
    },
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const rankingRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findContainer = (id: string) => {
    if (id in state.tiers) return id as TierId | 'unranked';
    
    return Object.keys(state.tiers).find((key) =>
      state.tiers[key as TierId | 'unranked'].find((item) => item.id === id)
    ) as TierId | 'unranked';
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    const activeId = active.id as string;
    const overId = over?.id as string;

    if (!overId) return;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setState((prev) => {
      const activeItems = prev.tiers[activeContainer];
      const overItems = prev.tiers[overContainer];

      const activeIndex = activeItems.findIndex((item) => item.id === activeId);
      const overIndex = overId in prev.tiers 
        ? overItems.length 
        : overItems.findIndex((item) => item.id === overId);

      const itemToMove = activeItems[activeIndex];

      return {
        ...prev,
        tiers: {
          ...prev.tiers,
          [activeContainer]: activeItems.filter((i) => i.id !== activeId),
          [overContainer]: [
            ...overItems.slice(0, overIndex),
            itemToMove,
            ...overItems.slice(overIndex),
          ],
        },
      };
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeId = active.id as string;
    const overId = over?.id as string;

    setActiveId(null);

    if (!overId) return;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer) return;

    // 同一容器内排序
    if (activeContainer === overContainer) {
      const items = state.tiers[activeContainer];
      const activeIndex = items.findIndex((i) => i.id === activeId);
      const overIndex = items.findIndex((i) => i.id === overId);

      if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
        setState((prev) => ({
          ...prev,
          tiers: {
            ...prev.tiers,
            [activeContainer]: arrayMove(prev.tiers[activeContainer], activeIndex, overIndex),
          },
        }));
      }
    } else {
      // 跨容器移动 - 在 handleDragOver 中已处理，这里确保状态一致
      const activeItems = state.tiers[activeContainer];
      const itemExists = activeItems.find((i) => i.id === activeId);
      
      if (itemExists) {
        const overItems = state.tiers[overContainer];
        const overIndex = overId in state.tiers 
          ? overItems.length 
          : overItems.findIndex((item) => item.id === overId);

        setState((prev) => ({
          ...prev,
          tiers: {
            ...prev.tiers,
            [activeContainer]: prev.tiers[activeContainer].filter((i) => i.id !== activeId),
            [overContainer]: [
              ...prev.tiers[overContainer].slice(0, overIndex >= 0 ? overIndex : prev.tiers[overContainer].length),
              itemExists,
              ...prev.tiers[overContainer].slice(overIndex >= 0 ? overIndex : prev.tiers[overContainer].length),
            ],
          },
        }));
      }
    }
  };

  const handleUpload = (newItems: RankingItem[]) => {
    setState((prev) => ({
      ...prev,
      tiers: {
        ...prev.tiers,
        unranked: [...prev.tiers.unranked, ...newItems],
      },
    }));
  };

  const handleExportImage = async () => {
    if (!rankingRef.current) return;
    
    try {
      const canvas = await html2canvas(rankingRef.current, {
        backgroundColor: '#1a1a1a',
        scale: 2,
      });
      
      const link = document.createElement('a');
      link.download = `${state.title || '排名图'}_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
    }
  };

  const activeItem = activeId 
    ? Object.values(state.tiers).flat().find((i) => i.id === activeId) 
    : null;

  return (
    <div className="h-full flex flex-col">
      {/* Header - 压缩高度 */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-white dark:bg-gray-800 border-b border-gray-300 dark:border-gray-700 print:hidden shrink-0 transition-colors duration-200">
        <input
          type="text"
          value={state.title}
          onChange={(e) => setState({ ...state, title: e.target.value })}
          className="text-lg font-bold text-gray-900 dark:text-white bg-transparent border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 outline-none max-w-md px-1 transition-all"
          placeholder="请输入排名标题"
        />
        <div className="flex items-center gap-2">
          <ImageUploader onUpload={handleUpload} />
          <button
            onClick={handleExportImage}
            className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 active:scale-95 transition-all"
          >
            导出图片
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 overflow-hidden">
          {/* 左侧排名区 */}
          <div ref={rankingRef} className="flex-1 flex flex-col bg-[#1a1a1a]">
            {TIERS.map((tier) => (
              <TierRow
                key={tier.id}
                id={tier.id}
                label={tier.label}
                bgColor={tier.bgColor}
                textColor={tier.textColor}
                items={state.tiers[tier.id]}
              />
            ))}
          </div>

          {/* 分割线 */}
          <div className="w-px bg-gray-400 print:hidden" />

          {/* 右侧待排区 - 宽度与排序区行高一致 */}
          <div className="w-[calc((100vh-44px)/5)] flex flex-col bg-gray-100 dark:bg-gray-800 print:hidden transition-colors duration-200">
            <div className="px-2 py-1.5 border-b border-gray-300 dark:border-gray-700 bg-gray-200 dark:bg-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 flex justify-between items-center shrink-0 transition-colors duration-200">
              <span>待排区</span>
              <span className="bg-blue-500 text-white text-xs px-1.5 rounded-full">
                {state.tiers.unranked.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto">
              <TierRow
                id="unranked"
                label=""
                items={state.tiers.unranked}
                variant="column"
              />
            </div>
          </div>
        </div>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
          {activeItem ? <RankItem item={activeItem} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
