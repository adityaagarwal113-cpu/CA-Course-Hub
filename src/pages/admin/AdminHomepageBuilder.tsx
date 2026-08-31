import React, { useState } from 'react';
import { 
  Layout, 
  ArrowUp, 
  ArrowDown, 
  Eye, 
  EyeOff, 
  Edit, 
  Save, 
  RotateCcw, 
  Check, 
  Layers, 
  Sparkles,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { HomepageSectionConfig, PageView } from '../../types';

interface AdminHomepageBuilderProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminHomepageBuilder: React.FC<AdminHomepageBuilderProps> = ({ onNavigate }) => {
  const [sections, setSections] = useState<HomepageSectionConfig[]>(() => DataService.getHomepageSections());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<HomepageSectionConfig>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleToggleEnable = (id: string) => {
    const updated = sections.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s);
    setSections(updated);
    DataService.saveHomepageSections(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const newSections = [...sections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIdx];
    newSections[targetIdx] = temp;

    // re-assign orders
    const reordered = newSections.map((s, i) => ({ ...s, order: i + 1 }));
    setSections(reordered);
    DataService.saveHomepageSections(reordered);
  };

  const startEdit = (sec: HomepageSectionConfig) => {
    setEditingId(sec.id);
    setEditForm({
      heading: sec.heading || '',
      subtitle: sec.subtitle || '',
      badgeText: sec.badgeText || '',
      ctaText: sec.ctaText || ''
    });
  };

  const saveEdit = (id: string) => {
    const updated = sections.map(s => s.id === id ? { ...s, ...editForm } : s);
    setSections(updated);
    DataService.saveHomepageSections(updated);
    setEditingId(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetToDefault = () => {
    if (confirm('Reset homepage layout configuration to original default structure?')) {
      DataService.resetToDemoSeed();
      setSections(DataService.getHomepageSections());
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 mb-1">
            <Layout className="w-3.5 h-3.5" />
            <span>Homepage Section CMS</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Homepage Section Builder & Reorder
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Control the visual sequence, visibility, titles, and subtitles of every section on the public homepage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetToDefault}
            className="px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={() => onNavigate('home')}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition flex items-center gap-1.5 shadow-xs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Live Homepage</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Homepage configuration updated successfully! Changes are live on the homepage.</span>
        </div>
      )}

      {/* Sections List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>Active Sections ({sections.filter(s => s.enabled).length} / {sections.length} Enabled)</span>
          <span>Actions</span>
        </div>

        <div className="divide-y divide-slate-100">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              id={`admin-section-row-${sec.id}`}
              className={`p-4 transition ${sec.enabled ? 'bg-white' : 'bg-slate-50/60 opacity-60'}`}
            >
              {editingId === sec.id ? (
                <div className="space-y-3 p-2 bg-blue-50/50 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-900 uppercase">Editing Section: {sec.type}</span>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Heading</label>
                      <input
                        type="text"
                        value={editForm.heading || ''}
                        onChange={(e) => setEditForm({ ...editForm, heading: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Badge Text</label>
                      <input
                        type="text"
                        value={editForm.badgeText || ''}
                        onChange={(e) => setEditForm({ ...editForm, badgeText: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Subtitle / Description</label>
                    <input
                      type="text"
                      value={editForm.subtitle || ''}
                      onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => saveEdit(sec.id)}
                      className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-lg transition flex items-center gap-1 shadow-xs"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Section</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="w-6 text-center text-xs font-black text-slate-400">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 truncate">
                          {sec.heading || sec.type}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {sec.type}
                        </span>
                        {sec.enabled ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                            Hidden
                          </span>
                        )}
                      </div>
                      {sec.subtitle && (
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {sec.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, 'up')}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition text-slate-700"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={idx === sections.length - 1}
                      onClick={() => handleMove(idx, 'down')}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition text-slate-700"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleEnable(sec.id)}
                      className={`p-1.5 rounded-lg border transition ${
                        sec.enabled 
                          ? 'border-slate-200 text-slate-700 hover:bg-slate-100' 
                          : 'border-blue-200 bg-blue-50 text-blue-700'
                      }`}
                      title={sec.enabled ? 'Hide Section' : 'Show Section'}
                    >
                      {sec.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => startEdit(sec)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
                      title="Edit Titles"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
