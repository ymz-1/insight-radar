import { motion } from 'framer-motion';
import type { Stats } from '../../services/api';
import { SOURCE_LABELS } from '../../utils/hotspotHelpers';

const SOURCE_COLORS: Record<string, string> = {
  twitter: '#1da1f2',
  bing: '#00809d',
  google: '#4285f4',
  hackernews: '#ff6600',
  sogou: '#fb6022',
  bilibili: '#00a1d6',
  weibo: '#e6162d',
  duckduckgo: '#de5833',
};

interface SourceChartProps {
  bySource: Stats['bySource'];
}

export function SourceChart({ bySource }: SourceChartProps) {
  const entries = Object.entries(bySource).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  if (total === 0) {
    return (
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10">
        <h3 className="text-sm font-medium text-slate-400 mb-3">来源分布</h3>
        <p className="text-xs text-slate-600">暂无数据</p>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10">
      <h3 className="text-sm font-medium text-slate-400 mb-4">来源分布</h3>
      <div className="space-y-3">
        {entries.map(([source, count], i) => {
          const pct = Math.round((count / total) * 100);
          const color = SOURCE_COLORS[source] || '#0d9488';
          return (
            <motion.div
              key={source}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400">{SOURCE_LABELS[source] || source}</span>
                <span className="text-slate-500">{count} ({pct}%)</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
