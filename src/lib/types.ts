export type TierId = 'hang' | 'top' | 'superior' | 'npc' | 'la';

export interface RankingItem {
  id: string;
  imageUrl: string;
}

export interface RankingState {
  title: string;
  tiers: Record<TierId | 'unranked', RankingItem[]>;
}

export const TIERS: { id: TierId; label: string; bgColor: string; textColor: string }[] = [
  { id: 'hang', label: '夯', bgColor: '#ef4444', textColor: '#fde047' },
  { id: 'top', label: '顶级', bgColor: '#f97316', textColor: '#ffffff' },
  { id: 'superior', label: '人上人', bgColor: '#eab308', textColor: '#7e22ce' },
  { id: 'npc', label: 'NPC', bgColor: '#3b82f6', textColor: '#a5f3fc' },
  { id: 'la', label: '拉完了', bgColor: '#6b7280', textColor: '#fca5a5' },
];
