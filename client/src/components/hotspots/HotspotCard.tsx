import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame, Search, ExternalLink, AlertTriangle, Zap, TrendingUp,
  Twitter, Globe, Eye, Activity, Target, MessageCircle, Repeat2,
  Quote, User, Shield, ShieldAlert, ChevronDown, ChevronUp,
  ThermometerSun, FileText
} from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Hotspot } from '../../services/api';
import { calcHeatScore, getHeatLevel, SOURCE_LABELS } from '../../utils/hotspotHelpers';
import { relativeTime } from '../../utils/relativeTime';

function RelevanceRing({ relevance }: { relevance: number }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (relevance / 100) * circumference;
  const color = relevance >= 80 ? '#10b981' : relevance >= 50 ? '#0d9488' : '#64748b';

  return (
    <div className="relative shrink-0 w-12 h-12 flex items-center justify-center">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
        <circle
          cx="22" cy="22" r={radius} fill="none"
          stroke={color} strokeWidth="3" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[10px] font-semibold text-slate-300">{relevance}</span>
    </div>
  );
}

interface HotspotCardProps {
  hotspot: Hotspot;
  index?: number;
  expandedReasons: Set<string>;
  expandedContents: Set<string>;
  onToggleReason: (id: string) => void;
  onToggleContent: (id: string) => void;
  compact?: boolean;
}

function getImportanceIcon(importance: string) {
  switch (importance) {
    case 'urgent': return <AlertTriangle className="w-4 h-4" />;
    case 'high': return <Flame className="w-4 h-4" />;
    case 'medium': return <Zap className="w-4 h-4" />;
    default: return <TrendingUp className="w-4 h-4" />;
  }
}

function getSourceIcon(source: string) {
  switch (source) {
    case 'twitter': return <Twitter className="w-4 h-4" />;
    case 'bilibili': return <Eye className="w-4 h-4" />;
    case 'weibo': return <Activity className="w-4 h-4" />;
    case 'sogou': return <Search className="w-4 h-4" />;
    case 'hackernews': return <Zap className="w-4 h-4" />;
    default: return <Globe className="w-4 h-4" />;
  }
}

export function HotspotCard({
  hotspot,
  index = 0,
  expandedReasons,
  expandedContents,
  onToggleReason,
  onToggleContent,
  compact = false,
}: HotspotCardProps) {
  const heatScore = calcHeatScore(hotspot);
  const heat = getHeatLevel(heatScore);
  const isUrgent = hotspot.importance === 'urgent';

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn(
        'group p-5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border transition-all',
        isUrgent ? 'border-amber-500/30 hover:border-amber-500/50' : 'border-white/5 hover:border-teal-500/20'
      )}
    >
      <div className="flex items-start gap-4">
        {!compact && <RelevanceRing relevance={hotspot.relevance} />}

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={cn(
              'px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider flex items-center',
              hotspot.importance === 'urgent' && 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
              hotspot.importance === 'high' && 'bg-orange-500/15 text-orange-400 border border-orange-500/20',
              hotspot.importance === 'medium' && 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
              hotspot.importance === 'low' && 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
            )}>
              {getImportanceIcon(hotspot.importance)}
              <span className="ml-1">{hotspot.importance}</span>
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-600">
              {getSourceIcon(hotspot.source)}
              {SOURCE_LABELS[hotspot.source] || hotspot.source}
            </span>
            {hotspot.keyword && (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-400 border border-teal-500/20">
                {hotspot.keyword.text}
              </span>
            )}
            {!hotspot.isReal && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-dashed border-red-500/30">
                <ShieldAlert className="w-3 h-3" />可疑
              </span>
            )}
            {hotspot.isReal && hotspot.relevance >= 80 && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Shield className="w-3 h-3" />可信
              </span>
            )}
            {hotspot.keywordMentioned === true && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Target className="w-3 h-3" />直接提及
              </span>
            )}
            {hotspot.keywordMentioned === false && (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                <Target className="w-3 h-3" />间接相关
              </span>
            )}
            <span className={cn('flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 font-medium', heat.color)}>
              <ThermometerSun className="w-3 h-3" />
              {heat.label} {heatScore}
            </span>
          </div>

          <h3 className="font-medium text-white mb-2 line-clamp-2 group-hover:text-teal-400 transition-colors">
            {hotspot.title}
          </h3>

          {hotspot.summary && (
            <div className="mb-3">
              <span className="text-[10px] text-teal-400/60 font-medium mr-1.5">AI 摘要</span>
              <span className="text-sm text-slate-500">{hotspot.summary}</span>
            </div>
          )}

          {!compact && hotspot.authorName && (
            <div className="flex items-center gap-2 mb-3">
              {hotspot.authorAvatar ? (
                <img src={hotspot.authorAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-slate-600" />
              )}
              <span className="text-xs text-slate-400">
                {hotspot.authorName}
                {hotspot.authorUsername && <span className="text-slate-600 ml-1">@{hotspot.authorUsername}</span>}
              </span>
              {hotspot.authorVerified && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-400">✓ 认证</span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mb-2">
            {compact && (
              <span className="flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />相关性 {hotspot.relevance}%
              </span>
            )}
            {hotspot.likeCount != null && hotspot.likeCount > 0 && (
              <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" />{hotspot.likeCount.toLocaleString()}</span>
            )}
            {hotspot.retweetCount != null && hotspot.retweetCount > 0 && (
              <span className="flex items-center gap-1"><Repeat2 className="w-3.5 h-3.5" />{hotspot.retweetCount.toLocaleString()}</span>
            )}
            {hotspot.replyCount != null && hotspot.replyCount > 0 && (
              <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{hotspot.replyCount.toLocaleString()}</span>
            )}
            {hotspot.viewCount != null && hotspot.viewCount > 0 && (
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{hotspot.viewCount.toLocaleString()}</span>
            )}
            {hotspot.quoteCount != null && hotspot.quoteCount > 0 && (
              <span className="flex items-center gap-1"><Quote className="w-3.5 h-3.5" />{hotspot.quoteCount.toLocaleString()}</span>
            )}
          </div>

          {!compact && (
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
              {hotspot.publishedAt && (
                <span className="flex items-center gap-1">
                  发布 {relativeTime(hotspot.publishedAt)}
                </span>
              )}
              <span className="flex items-center gap-1">
                抓取 {relativeTime(hotspot.createdAt)}
              </span>
            </div>
          )}

          {!compact && hotspot.relevanceReason && (
            <div className="mt-2">
              <button
                onClick={() => onToggleReason(hotspot.id)}
                className="flex items-center gap-1 text-[11px] text-teal-400/70 hover:text-teal-400 transition-colors"
              >
                {expandedReasons.has(hotspot.id) ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                AI 分析理由
              </button>
              <AnimatePresence>
                {expandedReasons.has(hotspot.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-xs text-slate-500 mt-1 pl-4 border-l-2 border-teal-500/20">
                      {hotspot.relevanceReason}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {!compact && hotspot.content && hotspot.content !== hotspot.summary && (
            <div className="mt-2">
              <button
                onClick={() => onToggleContent(hotspot.id)}
                className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                {expandedContents.has(hotspot.id) ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                <FileText className="w-3 h-3" />原始内容
              </button>
              <AnimatePresence>
                {expandedContents.has(hotspot.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-xs text-slate-500 mt-1 pl-4 border-l-2 border-white/10 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                      {hotspot.content}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <a
          href={hotspot.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'shrink-0 p-2.5 rounded-xl transition-all',
            compact
              ? 'bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 text-sm font-medium px-4 py-2'
              : 'bg-white/5 hover:bg-teal-500/20 text-slate-500 hover:text-teal-400 opacity-0 group-hover:opacity-100'
          )}
        >
          {compact ? '查看' : <ExternalLink className="w-4 h-4" />}
        </a>
      </div>
    </motion.div>
  );
}
