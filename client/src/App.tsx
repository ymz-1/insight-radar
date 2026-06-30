import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Search, Check, X, Activity, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  keywordsApi, hotspotsApi, notificationsApi, triggerHotspotCheck,
  type Keyword, type Hotspot, type Stats, type Notification
} from './services/api';
import { onNewHotspot, onNotification, subscribeToKeywords } from './services/socket';
import { cn } from './lib/utils';
import { Spotlight } from './components/ui/spotlight';
import { BackgroundBeams } from './components/ui/background-beams';
import FilterSortBar, { defaultFilterState, type FilterState } from './components/FilterSortBar';
import { sortHotspots } from './utils/sortHotspots';
import { Sidebar, type TabKey } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { StatsGrid } from './components/dashboard/StatsGrid';
import { SourceChart } from './components/dashboard/SourceChart';
import { RadarDecoration } from './components/dashboard/RadarDecoration';
import { HotspotCard } from './components/hotspots/HotspotCard';
import { KeywordsPanel } from './components/keywords/KeywordsPanel';
import { SearchPanel } from './components/search/SearchPanel';
import { SettingsPanel } from './components/settings/SettingsPanel';

function App() {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [dashboardFilters, setDashboardFilters] = useState<FilterState>({ ...defaultFilterState });
  const [searchFilters, setSearchFilters] = useState<FilterState>({ ...defaultFilterState });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchResults, setSearchResults] = useState<Hotspot[]>([]);
  const [expandedReasons, setExpandedReasons] = useState<Set<string>>(new Set());
  const [expandedContents, setExpandedContents] = useState<Set<string>>(new Set());
  const [allReasonsExpanded, setAllReasonsExpanded] = useState(false);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const filterParams: Record<string, string | number> = { limit: 20, page: currentPage };
      if (dashboardFilters.source) filterParams.source = dashboardFilters.source;
      if (dashboardFilters.importance) filterParams.importance = dashboardFilters.importance;
      if (dashboardFilters.keywordId) filterParams.keywordId = dashboardFilters.keywordId;
      if (dashboardFilters.timeRange) filterParams.timeRange = dashboardFilters.timeRange;
      if (dashboardFilters.isReal) filterParams.isReal = dashboardFilters.isReal;
      if (dashboardFilters.sortBy) filterParams.sortBy = dashboardFilters.sortBy;
      if (dashboardFilters.sortOrder) filterParams.sortOrder = dashboardFilters.sortOrder;

      const [keywordsData, hotspotsData, statsData, notifData] = await Promise.all([
        keywordsApi.getAll(),
        hotspotsApi.getAll(filterParams as Parameters<typeof hotspotsApi.getAll>[0]),
        hotspotsApi.getStats(),
        notificationsApi.getAll({ limit: 20 }),
      ]);
      setKeywords(keywordsData);
      setHotspots(hotspotsData.data);
      setTotalPages(hotspotsData.pagination.totalPages);
      setStats(statsData);
      setNotifications(notifData.data);
      setUnreadCount(notifData.unreadCount);

      const activeKeywords = keywordsData.filter(k => k.isActive).map(k => k.text);
      if (activeKeywords.length > 0) subscribeToKeywords(activeKeywords);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [dashboardFilters, currentPage]);

  useEffect(() => { setCurrentPage(1); }, [dashboardFilters]);
  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const unsubHotspot = onNewHotspot((hotspot) => {
      setHotspots(prev => [hotspot as Hotspot, ...prev.slice(0, 19)]);
      showToast('发现新热点: ' + hotspot.title.slice(0, 30), 'success');
      loadData();
    });
    const unsubNotif = onNotification(() => setUnreadCount(prev => prev + 1));
    return () => { unsubHotspot(); unsubNotif(); };
  }, [loadData, showToast]);

  const handleAddKeyword = async (text: string, category?: string) => {
    try {
      const keyword = await keywordsApi.create({ text, category });
      setKeywords(prev => [keyword, ...prev]);
      showToast('关键词添加成功', 'success');
      subscribeToKeywords([keyword.text]);
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : '添加失败', 'error');
    }
  };

  const handleUpdateKeyword = async (id: string, data: { text?: string; category?: string }) => {
    try {
      const updated = await keywordsApi.update(id, data);
      setKeywords(prev => prev.map(k => k.id === id ? updated : k));
      showToast('关键词已更新', 'success');
    } catch {
      showToast('更新失败', 'error');
    }
  };

  const handleDeleteKeyword = async (id: string) => {
    try {
      await keywordsApi.delete(id);
      setKeywords(prev => prev.filter(k => k.id !== id));
      showToast('关键词已删除', 'success');
    } catch {
      showToast('删除失败', 'error');
    }
  };

  const handleToggleKeyword = async (id: string) => {
    try {
      const updated = await keywordsApi.toggle(id);
      setKeywords(prev => prev.map(k => k.id === id ? updated : k));
    } catch {
      showToast('操作失败', 'error');
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    try {
      const result = await hotspotsApi.search(searchQuery);
      setSearchResults(result.results);
      showToast(`找到 ${result.results.length} 条结果`, 'success');
    } catch {
      showToast('搜索失败', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualCheck = async () => {
    setIsChecking(true);
    try {
      await triggerHotspotCheck();
      showToast('热点检查已触发', 'success');
      setTimeout(loadData, 5000);
    } catch {
      showToast('触发失败', 'error');
    } finally {
      setIsChecking(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const toggleReason = (id: string) => {
    setExpandedReasons(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleContent = (id: string) => {
    setExpandedContents(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAllReasons = (list: Hotspot[]) => {
    if (allReasonsExpanded) {
      setExpandedReasons(new Set());
    } else {
      setExpandedReasons(new Set(list.filter(h => h.relevanceReason).map(h => h.id)));
    }
    setAllReasonsExpanded(!allReasonsExpanded);
  };

  const filteredSearchResults = useMemo(() => {
    let results = [...searchResults];
    if (searchFilters.source) results = results.filter(h => h.source === searchFilters.source);
    if (searchFilters.importance) results = results.filter(h => h.importance === searchFilters.importance);
    if (searchFilters.isReal === 'true') results = results.filter(h => h.isReal);
    else if (searchFilters.isReal === 'false') results = results.filter(h => !h.isReal);
    if (searchFilters.keywordId) results = results.filter(h => h.keyword?.id === searchFilters.keywordId);
    if (searchFilters.timeRange) {
      const now = new Date();
      let dateFrom: Date | null = null;
      switch (searchFilters.timeRange) {
        case '1h': dateFrom = new Date(now.getTime() - 3600000); break;
        case 'today': dateFrom = new Date(now); dateFrom.setHours(0, 0, 0, 0); break;
        case '7d': dateFrom = new Date(now.getTime() - 7 * 86400000); break;
        case '30d': dateFrom = new Date(now.getTime() - 30 * 86400000); break;
      }
      if (dateFrom) results = results.filter(h => new Date(h.createdAt) >= dateFrom!);
    }
    return sortHotspots(results, searchFilters.sortBy || 'createdAt', (searchFilters.sortOrder || 'desc') as 'asc' | 'desc');
  }, [searchResults, searchFilters]);

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden flex">
      <BackgroundBeams className="z-0 opacity-40" />
      <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#0d9488" />
      <RadarDecoration />
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1 flex flex-col min-h-screen relative z-10 pb-16 md:pb-0">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                'fixed top-6 left-1/2 z-50 px-5 py-3 rounded-xl backdrop-blur-xl flex items-center gap-3 shadow-2xl',
                toast.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/30 text-red-400'
              )}
            >
              {toast.type === 'success' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              <span className="text-sm font-medium">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <Header
          isChecking={isChecking}
          onManualCheck={handleManualCheck}
          unreadCount={unreadCount}
          showNotifications={showNotifications}
          onToggleNotifications={() => setShowNotifications(v => !v)}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
        />

        <main className="flex-1 px-6 py-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {stats && (
                <div className="grid lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <StatsGrid stats={stats} activeKeywords={keywords.filter(k => k.isActive).length} />
                  </div>
                  <SourceChart bySource={stats.bySource} />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Flame className="w-5 h-5 text-amber-500" />
                    实时热点流
                  </h2>
                  <span className="text-xs text-slate-600 flex items-center gap-1">
                    <Activity className="w-3 h-3" />自动更新
                  </span>
                </div>

                <div className="mb-5">
                  <FilterSortBar filters={dashboardFilters} onChange={setDashboardFilters} keywords={keywords} />
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
                  </div>
                ) : hotspots.length === 0 ? (
                  <div className="text-center py-16 rounded-2xl border border-dashed border-teal-500/15">
                    <Search className="w-8 h-8 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-500">尚未发现热点</p>
                    <p className="text-sm text-slate-600 mt-1">添加监控关键词开始追踪</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hotspots.some(h => h.relevanceReason) && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => toggleAllReasons(hotspots)}
                          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-teal-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
                        >
                          <ChevronsUpDown className="w-3.5 h-3.5" />
                          {allReasonsExpanded ? '折叠所有理由' : '展开所有理由'}
                        </button>
                      </div>
                    )}
                    {hotspots.map((hotspot, index) => (
                      <HotspotCard
                        key={hotspot.id}
                        hotspot={hotspot}
                        index={index}
                        expandedReasons={expandedReasons}
                        expandedContents={expandedContents}
                        onToggleReason={toggleReason}
                        onToggleContent={toggleContent}
                      />
                    ))}
                  </div>
                )}

                {totalPages > 1 && !isLoading && (
                  <div className="flex items-center justify-center gap-3 mt-6">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage <= 1}
                      className="p-2 rounded-xl bg-white/5 border border-teal-500/10 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs text-slate-500">{currentPage} / {totalPages}</span>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage >= totalPages}
                      className="p-2 rounded-xl bg-white/5 border border-teal-500/10 text-slate-400 hover:text-white disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'keywords' && (
            <KeywordsPanel
              keywords={keywords}
              onAdd={handleAddKeyword}
              onDelete={handleDeleteKeyword}
              onToggle={handleToggleKeyword}
              onUpdate={handleUpdateKeyword}
            />
          )}

          {activeTab === 'search' && (
            <SearchPanel
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              onSearch={handleSearch}
              isLoading={isLoading}
              searchFilters={searchFilters}
              onSearchFiltersChange={setSearchFilters}
              keywords={keywords}
              filteredResults={filteredSearchResults}
              searchResults={searchResults}
              expandedReasons={expandedReasons}
              expandedContents={expandedContents}
              onToggleReason={toggleReason}
              onToggleContent={toggleContent}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel showToast={showToast} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
