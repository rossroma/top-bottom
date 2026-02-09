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
      const BASE_SIZE = 1080; // 基础尺寸 1080x1080
      const TITLE_HEIGHT = state.title ? 96 : 0; // 标题高度
      const TIER_HEIGHT = (BASE_SIZE - TITLE_HEIGHT) / TIERS.length; // 每个分类的高度
      
      // 创建一个临时容器用于导出
      const exportContainer = document.createElement('div');
      exportContainer.style.position = 'fixed';
      exportContainer.style.left = '-9999px';
      exportContainer.style.top = '0';
      exportContainer.style.backgroundColor = '#1a1a1a';
      exportContainer.style.display = 'flex';
      exportContainer.style.flexDirection = 'column';
      exportContainer.style.width = `${BASE_SIZE}px`;
      
      // 如果有标题，添加标题元素
      if (state.title) {
        const titleDiv = document.createElement('div');
        titleDiv.style.height = `${TITLE_HEIGHT}px`;
        titleDiv.style.display = 'flex';
        titleDiv.style.alignItems = 'center';
        titleDiv.style.justifyContent = 'center';
        titleDiv.style.backgroundColor = '#1a1a1a';
        titleDiv.style.borderBottom = '1px solid #374151';
        
        const titleH1 = document.createElement('h1');
        titleH1.style.fontSize = '42px';
        titleH1.style.fontWeight = 'bold';
        titleH1.style.color = 'white';
        titleH1.style.margin = '0';
        titleH1.textContent = state.title;
        
        titleDiv.appendChild(titleH1);
        exportContainer.appendChild(titleDiv);
      }
      
      // 创建排名区域容器
      const rankingContainer = document.createElement('div');
      rankingContainer.style.flex = '1';
      rankingContainer.style.display = 'flex';
      rankingContainer.style.flexDirection = 'column';
      
      // 克隆每个分类行并设置固定高度
      TIERS.forEach((tier) => {
        const tierItems = state.tiers[tier.id];
        
        const tierRow = document.createElement('div');
        tierRow.style.height = `${TIER_HEIGHT}px`;
        tierRow.style.display = 'flex';
        tierRow.style.borderBottom = '1px solid #374151';
        
        // 标签区域
        const labelDiv = document.createElement('div');
        labelDiv.style.width = '120px';
        labelDiv.style.backgroundColor = tier.bgColor;
        labelDiv.style.color = tier.textColor;
        labelDiv.style.display = 'flex';
        labelDiv.style.alignItems = 'center';
        labelDiv.style.justifyContent = 'center';
        labelDiv.style.fontSize = '32px';
        labelDiv.style.fontWeight = 'bold';
        labelDiv.style.flexShrink = '0';
        labelDiv.textContent = tier.label;
        
        // 内容区域
        const contentDiv = document.createElement('div');
        contentDiv.style.flex = '1';
        contentDiv.style.display = 'flex';
        contentDiv.style.alignItems = 'center';
        contentDiv.style.gap = '12px';
        contentDiv.style.padding = '12px';
        contentDiv.style.backgroundColor = '#1a1a1a';
        contentDiv.style.overflowX = 'visible';
        
        // 添加图片项
        tierItems.forEach((item) => {
          const itemDiv = document.createElement('div');
          itemDiv.style.width = `${TIER_HEIGHT - 24}px`;
          itemDiv.style.height = `${TIER_HEIGHT - 24}px`;
          itemDiv.style.flexShrink = '0';
          itemDiv.style.borderRadius = '8px';
          itemDiv.style.overflow = 'hidden';
          itemDiv.style.backgroundColor = '#2d2d2d';
          
          const img = document.createElement('img');
          img.src = item.imageUrl;
          img.style.width = '100%';
          img.style.height = '100%';
          img.style.objectFit = 'cover';
          
          itemDiv.appendChild(img);
          contentDiv.appendChild(itemDiv);
        });
        
        tierRow.appendChild(labelDiv);
        tierRow.appendChild(contentDiv);
        rankingContainer.appendChild(tierRow);
      });
      
      exportContainer.appendChild(rankingContainer);
      
      // 临时添加到 DOM
      document.body.appendChild(exportContainer);
      
      // 等待图片加载
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 计算实际需要的宽度
      const contentDivs = exportContainer.querySelectorAll('[style*="overflowX"]');
      let maxContentWidth = 0;
      contentDivs.forEach((div) => {
        const scrollWidth = (div as HTMLElement).scrollWidth;
        maxContentWidth = Math.max(maxContentWidth, scrollWidth + 120); // 120 是标签宽度
      });
      
      // 如果内容宽度超过基础尺寸，调整容器宽度
      if (maxContentWidth > BASE_SIZE) {
        exportContainer.style.width = `${maxContentWidth}px`;
      }
      
      // 设置固定高度
      exportContainer.style.height = `${BASE_SIZE}px`;
      
      // 生成截图
      const canvas = await html2canvas(exportContainer, {
        backgroundColor: '#1a1a1a',
        scale: 1,
        width: maxContentWidth > BASE_SIZE ? maxContentWidth : BASE_SIZE,
        height: BASE_SIZE,
      });
      
      // 移除临时容器
      document.body.removeChild(exportContainer);
      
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
          <div ref={rankingRef} className="flex-1 min-w-0 flex flex-col bg-[#1a1a1a]">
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
          <div className="w-px shrink-0 bg-gray-400 print:hidden" />

          {/* 右侧待排区 - 宽度与排序区行高一致 */}
          <div className="w-[calc((100vh-44px)/5)] shrink-0 flex flex-col bg-gray-100 dark:bg-gray-800 print:hidden transition-colors duration-200">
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
