import type { Hotspot } from '../services/api';

export function calcHeatScore(h: Hotspot): number {
  const likes = h.likeCount ?? 0;
  const retweets = h.retweetCount ?? 0;
  const replies = h.replyCount ?? 0;
  const comments = h.commentCount ?? 0;
  const quotes = h.quoteCount ?? 0;
  const views = h.viewCount ?? 0;
  const raw = likes * 2 + retweets * 3 + replies * 1.5 + comments * 1.5 + quotes * 2 + views / 100;
  if (raw <= 0) return 0;
  return Math.min(100, Math.round(Math.log10(raw + 1) * 25));
}

export function getHeatLevel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: '爆', color: 'text-red-400' };
  if (score >= 60) return { label: '热', color: 'text-orange-400' };
  if (score >= 40) return { label: '温', color: 'text-amber-400' };
  if (score >= 20) return { label: '凉', color: 'text-teal-400' };
  return { label: '冷', color: 'text-slate-500' };
}

export const SOURCE_LABELS: Record<string, string> = {
  twitter: 'Twitter',
  bing: 'Bing',
  google: 'Google',
  sogou: '搜狗',
  bilibili: 'Bilibili',
  weibo: '微博热搜',
  hackernews: 'HackerNews',
  duckduckgo: 'DuckDuckGo',
};
