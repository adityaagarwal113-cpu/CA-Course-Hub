import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  Navigation
} from 'lucide-react';
import { NavigationItem, NavigationConfig, PageView } from '../../types';
import { DataService } from '../../services/dataService';

interface AdminNavigationPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminNavigationPage: React.FC<AdminNavigationPageProps> = ({ onNavigate }) => {
  const [navConfig, setNavConfig] = useState<NavigationConfig | null>(null);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form fields
  const [label, setLabel] = useState('');
  const [link, setLink] = useState('');
  const [badge, setBadge] = useState('');
  const [active, setActive] = useState(true);

  const loadNavItems = () => {
    const config = DataService.getNavigationConfig();
    setNavConfig(config);
  };

  useEffect(() => {
    loadNavItems();
    const unsub = DataService.subscribeToData(loadNavItems);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const headerLinks = navConfig?.headerLinks || [];

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setLabel('');
    setLink('/courses');
    setBadge('');
    setActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: NavigationItem) => {
    setEditingItem(item);
    setLabel(item.label);
    setLink(item.link);
    setBadge(item.badge || '');
    setActive(item.active);
    setIsModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !link.trim() || !navConfig) return;

    const currentLinks = [...(navConfig.headerLinks || [])];

    if (editingItem) {
      const idx = currentLinks.findIndex(i => i.id === editingItem.id);
      if (idx !== -1) {
        currentLinks[idx] = {
          ...editingItem,
          label,
          link,
          badge: badge.trim() || undefined,
          active
        };
      }
    } else {
      const newItem: NavigationItem = {
        id: `nav-${Date.now()}`,
        label,
        link,
        badge: badge.trim() || undefined,
        active,
        order: currentLinks.length + 1
      };
      currentLinks.push(newItem);
    }

    const updatedConfig: NavigationConfig = {
      ...navConfig,
      headerLinks: currentLinks
    };

    DataService.saveNavigationConfig(updatedConfig);
    setIsModalOpen(false);
    loadNavItems();
  };

  const handleDeleteItem = (id: string) => {
    if (!navConfig) return;
    if (window.confirm('Remove this navigation link?')) {
      const updatedConfig: NavigationConfig = {
        ...navConfig,
        headerLinks: navConfig.headerLinks.filter(i => i.id !== id)
      };
      DataService.saveNavigationConfig(updatedConfig);
      loadNavItems();
    }
  };

  const handleToggleActive = (item: NavigationItem) => {
    if (!navConfig) return;
    const currentLinks = navConfig.headerLinks.map(i => 
      i.id === item.id ? { ...i, active: !i.active } : i
    );
    DataService.saveNavigationConfig({
      ...navConfig,
      headerLinks: currentLinks
    });
    loadNavItems();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Header & Menu Navigation Builder</h2>
          <p className="text-xs text-slate-400">Customize the top navigation bar links, highlight pills, categories, and route destinations.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Nav items table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Order</th>
              <th className="p-3.5">Navigation Label</th>
              <th className="p-3.5">Destination URL / Route</th>
              <th className="p-3.5">Badge / Pill Highlight</th>
              <th className="p-3.5">Visibility</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {headerLinks.map((item, idx) => (
              <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3.5 font-mono text-slate-500">
                  #{idx + 1}
                </td>

                <td className="p-3.5 font-bold text-white">
                  {item.label}
                </td>

                <td className="p-3.5 font-mono text-indigo-300 text-[11px]">
                  {item.link}
                </td>

                <td className="p-3.5">
                  {item.badge ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">
                      {item.badge}
                    </span>
                  ) : (
                    <span className="text-slate-500 italic">None</span>
                  )}
                </td>

                <td className="p-3.5">
                  <button
                    onClick={() => handleToggleActive(item)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      item.active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{item.active ? 'Visible' : 'Hidden'}</span>
                  </button>
                </td>

                <td className="p-3.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditModal(item)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                      title="Edit Item"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg transition-colors"
                      title="Delete Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {headerLinks.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 text-xs">
                  No navigation menu items configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Menu Label</label>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g. CA Final Combos"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Route Path / URL</label>
                <input
                  type="text"
                  required
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="e.g. /combos or /courses?level=FINAL"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Badge Highlight (Optional)</label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. HOT, NEW, SALE"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="navActive"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700"
                />
                <label htmlFor="navActive" className="text-slate-300 font-medium">
                  Visible in Top Header Navigation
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
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
