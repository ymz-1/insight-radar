import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Loader2 } from 'lucide-react';
import { settingsApi } from '../../services/api';

interface SettingsPanelProps {
  onSaved?: () => void;
  showToast: (message: string, type: 'success' | 'error') => void;
}

export function SettingsPanel({ onSaved, showToast }: SettingsPanelProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [monitorIntervalMinutes, setMonitorIntervalMinutes] = useState('30');
  const [relevanceThreshold, setRelevanceThreshold] = useState('50');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [websocketNotifications, setWebsocketNotifications] = useState(true);

  useEffect(() => {
    settingsApi.getAll()
      .then(data => {
        if (data.monitorIntervalMinutes) setMonitorIntervalMinutes(data.monitorIntervalMinutes);
        if (data.relevanceThreshold) setRelevanceThreshold(data.relevanceThreshold);
        if (data.emailNotifications !== undefined) setEmailNotifications(data.emailNotifications !== 'false');
        if (data.websocketNotifications !== undefined) setWebsocketNotifications(data.websocketNotifications !== 'false');
      })
      .catch(() => showToast('加载设置失败', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsApi.update({
        monitorIntervalMinutes,
        relevanceThreshold,
        emailNotifications: String(emailNotifications),
        websocketNotifications: String(websocketNotifications),
      });
      showToast('设置已保存', 'success');
      onSaved?.();
    } catch {
      showToast('保存失败', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 text-teal-400 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="max-w-lg space-y-6">
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10 space-y-5">
        <h2 className="text-lg font-semibold text-white">监控设置</h2>

        <div>
          <label className="block text-sm text-slate-400 mb-2">扫描间隔（分钟）</label>
          <input
            type="number"
            min="5"
            max="1440"
            value={monitorIntervalMinutes}
            onChange={e => setMonitorIntervalMinutes(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-teal-500/15 text-white focus:outline-none focus:border-teal-500/40"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-2">AI 相关性阈值（0-100）</label>
          <input
            type="number"
            min="0"
            max="100"
            value={relevanceThreshold}
            onChange={e => setRelevanceThreshold(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-teal-500/15 text-white focus:outline-none focus:border-teal-500/40"
          />
          <p className="text-xs text-slate-600 mt-1">低于此分数的热点将被过滤</p>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-white/[0.02] border border-teal-500/10 space-y-4">
        <h2 className="text-lg font-semibold text-white">通知设置</h2>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-slate-300">WebSocket 实时推送</span>
          <button
            type="button"
            onClick={() => setWebsocketNotifications(v => !v)}
            className={`w-11 h-6 rounded-full transition-all relative ${websocketNotifications ? 'bg-teal-500' : 'bg-slate-700'}`}
          >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${websocketNotifications ? 'left-6' : 'left-1'}`} />
          </button>
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-slate-300">邮件通知（高/紧急热点）</span>
          <button
            type="button"
            onClick={() => setEmailNotifications(v => !v)}
            className={`w-11 h-6 rounded-full transition-all relative ${emailNotifications ? 'bg-teal-500' : 'bg-slate-700'}`}
          >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${emailNotifications ? 'left-6' : 'left-1'}`} />
          </button>
        </label>
      </div>

      <motion.button
        type="submit"
        disabled={saving}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-teal-400 text-white font-medium flex items-center gap-2 shadow-lg shadow-teal-500/25 disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        保存设置
      </motion.button>
    </form>
  );
}
