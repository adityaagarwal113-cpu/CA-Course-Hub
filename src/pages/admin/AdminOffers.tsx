import React, { useState } from 'react';
import { 
  Flame, 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  Calendar, 
  Save, 
  X, 
  Sparkles, 
  CheckCircle2,
  Tag
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { PromoOffer, CALevel, PageView } from '../../types';

interface AdminOffersProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminOffers: React.FC<AdminOffersProps> = ({ onNavigate }) => {
  const [offers, setOffers] = useState<PromoOffer[]>(() => DataService.getOffers());
  const [editingItem, setEditingItem] = useState<PromoOffer | null>(null);
  const [isNew, setIsNew] = useState(false);

  const levels: (CALevel | 'All')[] = ['All', 'CA Final', 'CA Intermediate', 'CA Foundation'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    if (isNew) {
      DataService.createOffer(editingItem);
    } else {
      DataService.updateOffer(editingItem);
    }

    setOffers(DataService.getOffers());
    setEditingItem(null);
    setIsNew(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this promotional campaign?')) {
      DataService.deleteOffer(id);
      setOffers(DataService.getOffers());
    }
  };

  const openNew = () => {
    const newItem: PromoOffer = {
      id: `off-${Date.now()}`,
      title: '',
      subtitle: '',
      discountText: 'FLAT 15% OFF',
      badge: 'SPECIAL OFFER',
      targetLevel: 'All',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      active: true,
      priority: 1,
      ctaText: 'Explore Offer',
      ctaPage: PageView.ALL_COURSES,
      bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80'
    };
    setEditingItem(newItem);
    setIsNew(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-900 mb-1">
            <Flame className="w-3.5 h-3.5" />
            <span>Marketing Campaigns & Deals</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Promotional Offers & Banners CMS
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure time-limited discount cards, festive offers, and target level campaigns for the /offers page and homepage.
          </p>
        </div>

        <button
          onClick={openNew}
          className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Promo Offer</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {isNew ? 'Create New Promo Offer' : 'Edit Promo Offer'}
              </h3>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Campaign Title</label>
                  <input
                    type="text"
                    required
                    value={editingItem.title}
                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Discount Tag (e.g. FLAT 20% OFF)</label>
                  <input
                    type="text"
                    required
                    value={editingItem.discountText || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, discountText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subtitle / Details</label>
                <textarea
                  rows={2}
                  required
                  value={editingItem.subtitle}
                  onChange={(e) => setEditingItem({ ...editingItem, subtitle: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target CA Level</label>
                  <select
                    value={editingItem.targetLevel || 'All'}
                    onChange={(e) => setEditingItem({ ...editingItem, targetLevel: e.target.value as CALevel | 'All' })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  >
                    {levels.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editingItem.startDate}
                    onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={editingItem.endDate}
                    onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Banner Image URL</label>
                  <input
                    type="url"
                    value={editingItem.bannerUrl || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, bannerUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={editingItem.ctaText || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, ctaText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingItem.active !== false}
                    onChange={(e) => setEditingItem({ ...editingItem, active: e.target.checked })}
                    className="rounded text-rose-600"
                  />
                  <span>Active Campaign</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Offer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Offers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer) => (
          <div
            key={offer.id}
            id={`admin-offer-card-${offer.id}`}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-rose-800 bg-rose-50 px-2.5 py-0.5 rounded border border-rose-100">
                  {offer.discountText || 'Offer'}
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  offer.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                }`}>
                  {offer.active ? 'Active' : 'Disabled'}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mb-1">
                {offer.title}
              </h3>
              <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                {offer.subtitle}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Ends: {new Date(offer.endDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setEditingItem(offer); setIsNew(false); }}
                  className="p-1.5 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(offer.id)}
                  className="p-1.5 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
