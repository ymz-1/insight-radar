import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Target, Pencil, Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Keyword } from '../../services/api';

interface KeywordsPanelProps {
  keywords: Keyword[];
  onAdd: (text: string, category?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (id: string, data: { text?: string; category?: string }) => Promise<void>;
}

export function KeywordsPanel({ keywords, onAdd, onDelete, onToggle, onUpdate }: KeywordsPanelProps) {
  const [newKeyword, setNewKeyword] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editCategory, setEditCategory] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;
    await onAdd(newKeyword.trim(), newCategory.trim() || undefined);
    setNewKeyword('');
    setNewCategory('');
  };

  const startEdit = (kw: Keyword) => {
    setEditingId(kw.id);
    setEditText(kw.text);
    setEditCategory(kw.category || '');
  };

  const saveEdit = async (id: string) => {
    if (!editText.trim()) return;
    await onUpdate(id, { text: editText.trim(), category: editCategory.trim() || undefined });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newKeyword}
            onChange={e => setNewKeyword(e.target.value)}
            placeholder="监控关键词，如：GPT-5、AI编程..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-teal-500/15 text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/40"
          />
          <input
            type="text"
            value={newCategory}
            onChange={e => setNewCategory(e.target.value)}
            placeholder="分类（可选）"
            className="sm:w-36 px-4 py-3 rounded-xl bg-white/5 border border-teal-500/15 text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/40"
          />
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-teal-400 text-white font-medium flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25"
          >
            <Plus className="w-4 h-4" />添加
          </motion.button>
        </div>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        <AnimatePresence>
          {keywords.map((keyword, i) => (
            <motion.div
              key={keyword.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.02 }}
              className={cn(
                'group p-4 rounded-xl border transition-all',
                keyword.isActive
                  ? 'bg-white/[0.03] border-teal-500/20 hover:border-teal-500/30'
                  : 'bg-white/[0.01] border-white/5 opacity-60'
              )}
            >
              {editingId === keyword.id ? (
                <div className="space-y-2">
                  <input
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-teal-500/15 text-white text-sm focus:outline-none"
                  />
                  <input
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value)}
                    placeholder="分类"
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-teal-500/15 text-white text-sm focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(keyword.id)} className="p-2 rounded-lg text-teal-400 hover:bg-teal-500/10">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-2 rounded-lg text-slate-500 hover:bg-white/5">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggle(keyword.id)}
                      className={cn('w-11 h-6 rounded-full transition-all relative', keyword.isActive ? 'bg-teal-500' : 'bg-slate-700')}
                    >
                      <span className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all', keyword.isActive ? 'left-6' : 'left-1')} />
                    </button>
                    <div>
                      <span className={cn('font-medium', keyword.isActive ? 'text-white' : 'text-slate-500')}>
                        {keyword.text}
                      </span>
                      {keyword.category && (
                        <span className="ml-2 text-xs text-slate-600">{keyword.category}</span>
                      )}
                      {keyword._count && keyword._count.hotspots > 0 && (
                        <span className="ml-2 text-xs text-slate-600">{keyword._count.hotspots} 条热点</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => startEdit(keyword)} className="p-2 rounded-lg text-slate-600 hover:text-teal-400 hover:bg-teal-500/10">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDelete(keyword.id)} className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {keywords.length === 0 && (
        <div className="text-center py-16 rounded-2xl border border-dashed border-teal-500/15">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <Target className="w-8 h-8 text-slate-600" />
          </div>
          <p className="text-slate-500">还没有监控关键词</p>
          <p className="text-sm text-slate-600 mt-1">添加你想追踪的热点关键词</p>
        </div>
      )}
    </div>
  );
}
