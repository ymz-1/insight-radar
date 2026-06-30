import { Activity, Target, Search, Settings, Radar } from 'lucide-react';
import { cn } from '../../lib/utils';

export type TabKey = 'dashboard' | 'keywords' | 'search' | 'settings';

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof Activity }[] = [
  { key: 'dashboard', label: '热点雷达', icon: Activity },
  { key: 'keywords', label: '监控词', icon: Target },
  { key: 'search', label: '搜索', icon: Search },
  { key: 'settings', label: '设置', icon: Settings },
];

interface SidebarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-teal-500/10 bg-[#030712]/80 backdrop-blur-xl">
        <div className="p-5 border-b border-teal-500/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-teal-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Radar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white tracking-tight">Insight Radar</h1>
              <p className="text-[10px] text-slate-500">智能热点情报</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => onTabChange(key)}
              className={cn(
                'w-full px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all',
                activeTab === key
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/20'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex border-t border-teal-500/10 bg-[#030712]/95 backdrop-blur-xl">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onTabChange(key)}
            className={cn(
              'flex-1 py-3 flex flex-col items-center gap-1 text-[10px] transition-all',
              activeTab === key ? 'text-teal-400' : 'text-slate-600'
            )}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
