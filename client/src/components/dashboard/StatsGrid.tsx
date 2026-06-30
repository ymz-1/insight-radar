import { motion } from 'framer-motion';
import { Activity, Clock, AlertTriangle, Target } from 'lucide-react';
import { Meteors } from '../ui/meteors';
import type { Stats } from '../../services/api';

interface StatsGridProps {
  stats: Stats;
  activeKeywords: number;
}

export function StatsGrid({ stats, activeKeywords }: StatsGridProps) {
  const cards = [
    {
      label: '总热点',
      value: stats.total,
      icon: Activity,
      color: 'teal',
      className: 'from-teal-500/10 border-teal-500/10',
      textColor: 'text-white',
    },
    {
      label: '今日新增',
      value: stats.today,
      icon: Clock,
      color: 'cyan',
      className: 'from-cyan-500/10 border-cyan-500/10',
      textColor: 'text-teal-400',
    },
    {
      label: '紧急热点',
      value: stats.urgent,
      icon: AlertTriangle,
      color: 'amber',
      className: 'from-amber-500/10 border-amber-500/10',
      textColor: 'text-amber-400',
      meteors: true,
    },
    {
      label: '监控词',
      value: activeKeywords,
      icon: Target,
      color: 'emerald',
      className: 'from-emerald-500/10 border-emerald-500/10',
      textColor: 'text-emerald-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className={`relative group p-5 rounded-2xl bg-gradient-to-br ${card.className} to-transparent border overflow-hidden`}
        >
          {card.meteors && <Meteors number={6} />}
          <div className="relative">
            <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
              <card.icon className="w-4 h-4" />
              {card.label}
            </div>
            <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
