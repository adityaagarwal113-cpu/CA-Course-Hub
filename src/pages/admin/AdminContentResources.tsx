import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Clock, 
  GraduationCap, 
  Save, 
  X, 
  Search,
  Check
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { ResourceArticle, ResourceCategory, CALevel, PageView } from '../../types';

interface AdminContentResourcesProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminContentResources: React.FC<AdminContentResourcesProps> = ({ onNavigate }) => {
  const [resources, setResources] = useState<ResourceArticle[]>(() => DataService.getResources());
  const [editingItem, setEditingItem] = useState<ResourceArticle | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState('');

  const categories: ResourceCategory[] = [
    'Faculty Comparison',
    'Study Guides',
    'Buying Guides',
    'Attempt Preparation',
    'CA Planning'
  ];

  const levels: (CALevel | 'All')[] = ['All', 'CA Final', 'CA Intermediate', 'CA Foundation'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    DataService.saveResource(editingItem);

    setResources(DataService.getResources(undefined, undefined, 'ALL'));
    setEditingItem(null);
    setIsNew(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this resource article?')) {
      DataService.deleteResource(id);
      setResources(DataService.getResources(undefined, undefined, 'ALL'));
    }
  };

  const openNew = () => {
    const newItem: ResourceArticle = {
      id: `res-${Date.now()}`,
      title: '',
      slug: '',
      category: 'Faculty Comparison',
      level: 'CA Final',
      readTimeMinutes: 6,
      summary: '',
      content: '',
      publishedDate: new Date().toISOString(),
      author: 'CA Course Hub Academic Team',
      status: 'PUBLISHED',
      tags: ['Study Guide', 'Faculty'],
      imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&q=80',
      createdAt: new Date().toISOString()
    };
    setEditingItem(newItem);
    setIsNew(true);
  };

  const filtered = resources.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic Knowledge Base CMS</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Study Guides & Faculty Comparisons Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create educational resources, both-group strategy roadmaps, and hardware mode selection articles.
          </p>
        </div>

        <button
          onClick={openNew}
          className="px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Resource Guide</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search study guides by title or category..."
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs"
        />
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {isNew ? 'Create New Resource Guide' : 'Edit Resource Guide'}
              </h3>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Guide Title</label>
                  <input
                    type="text"
                    required
                    value={editingItem.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = isNew ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : editingItem.slug;
                      setEditingItem({ ...editingItem, title, slug });
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Slug (URL)</label>
                  <input
                    type="text"
                    required
                    value={editingItem.slug}
                    onChange={(e) => setEditingItem({ ...editingItem, slug: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as ResourceCategory })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target CA Level</label>
                  <select
                    value={editingItem.level || 'All'}
                    onChange={(e) => setEditingItem({ ...editingItem, level: e.target.value as CALevel | 'All' })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  >
                    {levels.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Read Time (Minutes)</label>
                  <input
                    type="number"
                    min={1}
                    value={editingItem.readTimeMinutes || 5}
                    onChange={(e) => setEditingItem({ ...editingItem, readTimeMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={editingItem.imageUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Summary (Key Takeaways)</label>
                <textarea
                  rows={2}
                  required
                  value={editingItem.summary}
                  onChange={(e) => setEditingItem({ ...editingItem, summary: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Complete Guide Markdown / Content</label>
                <textarea
                  rows={7}
                  required
                  value={editingItem.content}
                  onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono"
                />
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
                  className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Guide</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Title & Level</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Read Time</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900 text-sm hover:text-emerald-700 cursor-pointer" onClick={() => onNavigate('resources', { slug: item.slug })}>
                      {item.title}
                    </div>
                    <div className="text-slate-500 text-[11px] mt-0.5 flex items-center gap-2">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">{item.level || 'All Levels'}</span>
                      <span>slug: /{item.slug}</span>
                    </div>
                  </td>
                  <td className="p-3.5 font-medium text-slate-700">
                    {item.category}
                  </td>
                  <td className="p-3.5 text-slate-600">
                    {item.readTimeMinutes || 5} mins
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-emerald-100 text-emerald-800">
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => { setEditingItem(item); setIsNew(false); }}
                      className="p-1.5 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
