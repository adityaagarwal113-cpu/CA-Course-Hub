import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  Tag, 
  ArrowRight,
  Eye,
  AlertCircle
} from 'lucide-react';
import { Announcement, PageView } from '../types';
import { DataService } from '../services/dataService';
import { Button } from '../components/ui/Button';

interface AdminAnnouncementsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminAnnouncementsPage: React.FC<AdminAnnouncementsPageProps> = ({ onNavigate }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Announcement>>({
    text: '',
    badge: 'NEW BATCH',
    linkText: 'Explore Now',
    targetPage: 'all-courses',
    priority: 1,
    active: true
  });
  const [isCreating, setIsCreating] = useState(false);

  const loadData = () => {
    setAnnouncements(DataService.getAnnouncements());
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleStartCreate = () => {
    setFormData({
      id: `ann_${Date.now()}`,
      text: '',
      badge: 'SPECIAL OFFER',
      linkText: 'View Details',
      targetPage: 'all-courses',
      priority: announcements.length + 1,
      active: true,
      createdAt: new Date().toISOString()
    });
    setIsCreating(true);
    setEditingId(null);
  };

  const handleStartEdit = (ann: Announcement) => {
    setFormData({ ...ann });
    setEditingId(ann.id);
    setIsCreating(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.text?.trim()) return;

    const annToSave: Announcement = {
      id: formData.id || `ann_${Date.now()}`,
      text: formData.text,
      badge: formData.badge,
      linkText: formData.linkText,
      targetPage: formData.targetPage,
      priority: Number(formData.priority) || 1,
      active: formData.active ?? true,
      startDate: formData.startDate,
      endDate: formData.endDate,
      createdAt: formData.createdAt || new Date().toISOString()
    };

    DataService.saveAnnouncement(annToSave);
    setIsCreating(false);
    setEditingId(null);
    loadData();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this announcement banner?')) {
      DataService.deleteAnnouncement(id);
      loadData();
    }
  };

  const handleToggleActive = (ann: Announcement) => {
    DataService.saveAnnouncement({
      ...ann,
      active: !ann.active
    });
    loadData();
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <div className="bg-white border-b border-zinc-200 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-zinc-900 flex items-center">
              <Sparkles className="w-6 h-6 mr-2 text-amber-500" />
              Announcement Bar Management
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Configure top marquee banners, flash sale notices, and targeted exam attempt promotions
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleStartCreate}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Add Announcement
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Create / Edit Form Modal or Card */}
        {(isCreating || editingId) && (
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-amber-300 shadow-lg p-6 space-y-4 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="font-serif font-bold text-lg text-zinc-900">
                {isCreating ? 'Create New Announcement' : 'Edit Announcement Banner'}
              </h3>
              <button
                type="button"
                onClick={() => { setIsCreating(false); setEditingId(null); }}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Announcement Message *</label>
                <input
                  type="text"
                  required
                  value={formData.text || ''}
                  onChange={e => setFormData({ ...formData, text: e.target.value })}
                  placeholder="e.g. 🔥 May 2027 CA Final Batches are now live! Flat 15% discount with code EARLYCA"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={formData.badge || ''}
                  onChange={e => setFormData({ ...formData, badge: e.target.value })}
                  placeholder="e.g. FLASH SALE, PARTNER OFFER"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs uppercase"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">CTA Link Text</label>
                <input
                  type="text"
                  value={formData.linkText || ''}
                  onChange={e => setFormData({ ...formData, linkText: e.target.value })}
                  placeholder="e.g. Explore Now, View Combos"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Target Page</label>
                <select
                  value={formData.targetPage || 'all-courses'}
                  onChange={e => setFormData({ ...formData, targetPage: e.target.value as PageView })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs bg-white"
                >
                  <option value="all-courses">All Courses</option>
                  <option value="combos">Combo Packages</option>
                  <option value="faculty">Faculty Directory</option>
                  <option value="exam-hub">Exam Attempt Hub</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Priority Order (1 = highest)</label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={formData.priority || 1}
                  onChange={e => setFormData({ ...formData, priority: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Start Date (Optional)</label>
                <input
                  type="date"
                  value={formData.startDate ? formData.startDate.split('T')[0] : ''}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">End Date (Optional)</label>
                <input
                  type="date"
                  value={formData.endDate ? formData.endDate.split('T')[0] : ''}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={formData.active ?? true}
                  onChange={e => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 rounded text-zinc-900"
                />
                <label htmlFor="activeCheck" className="font-semibold text-zinc-800">
                  Active & Display in Announcement Carousel
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => { setIsCreating(false); setEditingId(null); }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Check className="w-4 h-4" />}
              >
                Save Announcement
              </Button>
            </div>
          </form>
        )}

        {/* Announcements List */}
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
              Active & Scheduled Announcements ({announcements.length})
            </span>
          </div>

          <div className="divide-y divide-zinc-100">
            {announcements.map((ann, idx) => (
              <div key={ann.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/50 transition">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono font-bold text-zinc-400">#{ann.priority || idx + 1}</span>
                    {ann.badge && (
                      <span className="bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase px-2 py-0.5 rounded">
                        {ann.badge}
                      </span>
                    )}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ann.active ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-600'
                    }`}>
                      {ann.active ? 'Active' : 'Disabled'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-zinc-900">{ann.text}</p>
                  
                  <div className="flex items-center space-x-4 text-[11px] text-zinc-500 font-medium pt-0.5">
                    {ann.linkText && (
                      <span>Action: <strong className="text-zinc-700">{ann.linkText} → {ann.targetPage}</strong></span>
                    )}
                    {ann.endDate && (
                      <span>Valid until: <strong className="text-zinc-700">{new Date(ann.endDate).toLocaleDateString()}</strong></span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleActive(ann)}
                    className="text-xs"
                  >
                    {ann.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStartEdit(ann)}
                    leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  >
                    Edit
                  </Button>
                  <button
                    onClick={() => handleDelete(ann.id)}
                    className="p-2 text-zinc-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                    title="Delete Announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
