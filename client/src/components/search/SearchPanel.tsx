import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import FilterSortBar, { type FilterState } from '../FilterSortBar';
import { HotspotCard } from '../hotspots/HotspotCard';
import type { Hotspot, Keyword } from '../../services/api';

interface SearchPanelProps {
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onSearch: (e: React.FormEvent) => void;
  isLoading: boolean;
  searchFilters: FilterState;
  onSearchFiltersChange: (f: FilterState) => void;
  keywords: Keyword[];
  filteredResults: Hotspot[];
  searchResults: Hotspot[];
  expandedReasons: Set<string>;
  expandedContents: Set<string>;
  onToggleReason: (id: string) => void;
  onToggleContent: (id: string) => void;
}

export function SearchPanel({
  searchQuery,
  onSearchQueryChange,
  onSearch,
  isLoading,
  searchFilters,
  onSearchFiltersChange,
  keywords,
  filteredResults,
  searchResults,
  expandedReasons,
  expandedContents,
  onToggleReason,
  onToggleContent,
}: SearchPanelProps) {
  return (
    <div className="space-y-6">
      <form onSubmit={onSearch} className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => onSearchQueryChange(e.target.value)}
              placeholder="搜索热点内容..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-teal-500/15 text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/40"
            />
          </div>
          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-teal-400 text-white font-medium flex items-center gap-2 shadow-lg shadow-teal-500/25 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            搜索
          </motion.button>
        </div>
      </form>

      <FilterSortBar filters={searchFilters} onChange={onSearchFiltersChange} keywords={keywords} />

      <div className="space-y-3">
        {filteredResults.length === 0 && searchResults.length > 0 && (
          <div className="text-center py-12 rounded-2xl border border-dashed border-teal-500/15">
            <p className="text-slate-500">当前筛选条件下无结果</p>
          </div>
        )}
        {filteredResults.map((hotspot, i) => (
          <HotspotCard
            key={hotspot.id}
            hotspot={hotspot}
            index={i}
            compact
            expandedReasons={expandedReasons}
            expandedContents={expandedContents}
            onToggleReason={onToggleReason}
            onToggleContent={onToggleContent}
          />
        ))}
      </div>
    </div>
  );
}
