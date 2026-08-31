import React, { useState, useEffect } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  ArrowRight
} from 'lucide-react';
import { BannerItem, PageView } from '../../types';
import { DataService } from '../../services/dataService';

interface AdminBannersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminBannersPage: React.FC<AdminBannersPageProps> = ({ onNavigate }) => {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [ctaText, setCtaText] = useState('Explore Offer');
  const [linkUrl, setLinkUrl] = useState('/courses');
  const [imageUrl, setImageUrl] = useState('');
  const [active, setActive] = useState(true);

  const loadBanners = () => {
    const list = DataService.getBanners();
    setBanners(list);
  };

  useEffect(() => {
    loadBanners();
    const unsub = DataService.subscribeToData(loadBanners);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleOpenAddModal = () => {
    setEditingBanner(null);
    setTitle('');
    setSubtitle('');
    setBadgeText('NEW LAUNCH');
    setCtaText('Enroll Now');
    setLinkUrl('/courses');
    setImageUrl('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop');
    setActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (banner: BannerItem) => {
    setEditingBanner(banner);
    setTitle(banner.title);
    setSubtitle(banner.subtitle || '');
    setBadgeText(banner.badgeText || '');
    setCtaText(banner.ctaText || 'Explore Courses');
    setLinkUrl(banner.linkUrl || '/courses');
    setImageUrl(banner.imageUrl || '');
    setActive(banner.active);
    setIsModalOpen(true);
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingBanner) {
      DataService.updateBanner(editingBanner.id, {
        title,
        subtitle,
        badgeText,
        ctaText,
        linkUrl,
        imageUrl,
        active
      });
    } else {
      DataService.addBanner({
        title,
        subtitle,
        badgeText,
        ctaText,
        linkUrl,
        imageUrl,
        active,
        priority: banners.length + 1
      });
    }

    setIsModalOpen(false);
    loadBanners();
  };

  const handleDeleteBanner = (id: string) => {
    if (window.confirm('Delete this hero banner?')) {
      DataService.deleteBanner(id);
      loadBanners();
    }
  };

  const handleToggleActive = (banner: BannerItem) => {
    DataService.updateBanner(banner.id, {
      active: !banner.active
    });
    loadBanners();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Hero Banners & Carousel Manager</h2>
          <p className="text-xs text-slate-400">Configure visual slider banners, promotional tags, flash sale announcements, and redirect links.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Banner</span>
        </button>
      </div>

      {/* Banner Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map(banner => (
          <div 
            key={banner.id} 
            className={`rounded-2xl border overflow-hidden transition-all shadow-xl ${
              banner.active ? 'bg-slate-900 border-slate-800' : 'bg-slate-950/60 border-slate-800/40 opacity-60'
            }`}
          >
            {/* Banner Live Graphic Preview */}
            <div className="p-6 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 relative min-h-[160px] flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                {banner.badgeText && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 uppercase tracking-wider">
                    {banner.badgeText}
                  </span>
                )}
                <span className="text-[10px] bg-slate-950/80 text-slate-300 px-2 py-0.5 rounded font-mono">
                  Priority #{banner.priority}
                </span>
              </div>

              <div className="space-y-1 my-3">
                <h3 className="font-bold text-base text-white line-clamp-2">{banner.title}</h3>
                {banner.subtitle && <p className="text-xs text-indigo-200 line-clamp-1">{banner.subtitle}</p>}
              </div>

              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-lg flex items-center gap-1">
                  <span>{banner.ctaText || 'Explore'}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
                <span className="text-[10px] text-slate-300 font-mono">{banner.linkUrl}</span>
              </div>
            </div>

            {/* Management Controls Footer */}
            <div className="p-3.5 bg-slate-950 flex items-center justify-between border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleActive(banner)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    banner.active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {banner.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{banner.active ? 'Active' : 'Disabled'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditModal(banner)}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                  title="Edit Banner"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteBanner(banner.id)}
                  className="p-1.5 bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg transition-colors"
                  title="Delete Banner"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {banners.length === 0 && (
          <div className="col-span-2 py-12 text-center text-slate-500 text-xs bg-slate-900/40 rounded-2xl border border-slate-800">
            <ImageIcon className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p>No banners configured. Click "Add New Banner" to create the first homepage carousel item.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Banner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">{editingBanner ? 'Edit Banner' : 'Create Hero Banner'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Banner Heading / Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CA Final Super Combos — Save Up To 45%"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Sub-heading</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Validated with latest ICAI May/Nov 2026 examination syllabus"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Badge Tag</label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    placeholder="e.g. FLASH SALE • 2 DAYS"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Button CTA Text</label>
                  <input
                    type="text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    placeholder="e.g. Shop Combos"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">CTA URL Link</label>
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="/combos or /courses?level=FINAL"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700"
                />
                <label htmlFor="isActive" className="text-slate-300 font-medium">
                  Publish Banner Immediately on Homepage
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/40"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
