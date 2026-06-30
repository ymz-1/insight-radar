import { motion, AnimatePresence } from 'framer-motion';
import { Bell, RefreshCw, Radar } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Notification } from '../../services/api';

interface HeaderProps {
  isChecking: boolean;
  onManualCheck: () => void;
  unreadCount: number;
  showNotifications: boolean;
  onToggleNotifications: () => void;
  notifications: Notification[];
  onMarkAllRead: () => void;
}

export function Header({
  isChecking,
  onManualCheck,
  unreadCount,
  showNotifications,
  onToggleNotifications,
  notifications,
  onMarkAllRead,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#030712]/70 border-b border-teal-500/10">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 md:hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-teal-400 flex items-center justify-center">
            <Radar className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white">Insight Radar</h1>
            <p className="text-[10px] text-slate-500">智能热点情报</p>
          </div>
        </div>

        <div className="hidden md:block text-sm text-slate-500">
          多源情报 · AI 分析 · 实时推送
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            onClick={onManualCheck}
            disabled={isChecking}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              'px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-all',
              isChecking
                ? 'bg-teal-500/20 text-teal-400 cursor-wait'
                : 'bg-gradient-to-r from-teal-600 to-teal-400 text-white shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40'
            )}
          >
            <RefreshCw className={cn('w-4 h-4', isChecking && 'animate-spin')} />
            {isChecking ? '扫描中' : '立即扫描'}
          </motion.button>

          <div className="relative">
            <button
              onClick={onToggleNotifications}
              className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-teal-500/10 transition-all"
            >
              <Bell className="w-5 h-5 text-slate-400" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="absolute right-0 top-14 w-80 bg-[#0a0f1a]/95 backdrop-blur-2xl rounded-2xl border border-teal-500/15 shadow-2xl overflow-hidden"
                >
                  <div className="flex items-center justify-between p-4 border-b border-white/5">
                    <h3 className="font-medium text-white">通知</h3>
                    {unreadCount > 0 && (
                      <button onClick={onMarkAllRead} className="text-xs text-teal-400 hover:text-teal-300">
                        全部已读
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-slate-500 text-sm text-center py-8">暂无通知</p>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {notifications.slice(0, 10).map(n => (
                          <div key={n.id} className={cn('p-4 transition-colors', n.isRead ? 'opacity-50' : 'hover:bg-white/5')}>
                            <p className="text-sm font-medium text-white">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
