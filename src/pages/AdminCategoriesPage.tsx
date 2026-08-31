import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  BookOpen, 
  Sparkles, 
  ArrowUp, 
  ArrowDown, 
  GraduationCap,
  Save,
  Image
} from 'lucide-react';
import { MarketplaceCategory, SubjectConfig, HeroBannerConfig, CALevel, PageView } from '../types';
import { DataService } from '../services/dataService';
import { Button } from '../components/ui/Button';

interface AdminCategoriesPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminCategoriesPage: React.FC<AdminCategoriesPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'subjects' | 'hero'>('categories');
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [subjects, setSubjects] = useState<SubjectConfig[]>([]);
  const [heroBanner, setHeroBanner] = useState<HeroBannerConfig>(DataService.getHeroBanner());
  
  const [editingCategory, setEditingCategory] = useState<Partial<MarketplaceCategory> | null>(null);
  const [editingSubject, setEditingSubject] = useState<Partial<SubjectConfig> | null>(null);

  const loadData = () => {
    setCategories(DataService.getCategories());
    setSubjects(DataService.getSubjects());
    setHeroBanner(DataService.getHeroBanner());
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // Category Handlers
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.title) return;

    const catToSave: MarketplaceCategory = {
      id: editingCategory.id || `cat_${Date.now()}`,
      name: editingCategory.title || editingCategory.name || 'Category',
      title: editingCategory.title || editingCategory.name || 'Category',
      slug: editingCategory.slug || (editingCategory.title || editingCategory.name || 'category').toLowerCase().replace(/\s+/g, '-'),
      level: editingCategory.level,
      badge: editingCategory.badge,
      order: Number(editingCategory.order) || categories.length + 1,
      active: editingCategory.active ?? true,
      subcategories: editingCategory.subcategories || []
    };

    DataService.saveCategory(catToSave);
    setEditingCategory(null);
    loadData();
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('Delete this category?')) {
      DataService.deleteCategory(id);
      loadData();
    }
  };

  // Subject Handlers
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject?.name || !editingSubject?.code) return;

    const subToSave: SubjectConfig = {
      id: editingSubject.id || `sub_${Date.now()}`,
      name: editingSubject.name,
      code: editingSubject.code.toUpperCase(),
      level: editingSubject.level || 'CA Final',
      description: editingSubject.description || '',
      featured: editingSubject.featured ?? true,
      order: Number(editingSubject.order) || subjects.length + 1,
      active: editingSubject.active ?? true
    };

    DataService.saveSubject(subToSave);
    setEditingSubject(null);
    loadData();
  };

  const handleDeleteSubject = (id: string) => {
    if (confirm('Delete this subject configuration?')) {
      DataService.deleteSubject(id);
      loadData();
    }
  };

  // Hero Banner Handler
  const handleSaveHero = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.saveHeroBanner(heroBanner);
    alert('Hero Banner configuration updated successfully!');
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-zinc-200 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-zinc-900 flex items-center">
              <Layers className="w-6 h-6 mr-2 text-indigo-600" />
              Categories, Subjects & Hero Manager
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Customize marketplace navigation taxonomies, subjects codes, and homepage banner promotions
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-zinc-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'categories' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Categories ({categories.length})
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'subjects' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Subjects ({subjects.length})
            </button>
            <button
              onClick={() => setActiveTab('hero')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === 'hero' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Homepage Hero
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Tab 1: Marketplace Categories */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-lg font-bold text-zinc-900">
                Navigation Categories
              </h2>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setEditingCategory({
                  title: '',
                  slug: '',
                  badge: '',
                  level: 'CA Final',
                  order: categories.length + 1,
                  active: true
                })}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Category
              </Button>
            </div>

            {/* Category Form */}
            {editingCategory && (
              <form onSubmit={handleSaveCategory} className="bg-white rounded-2xl border border-indigo-200 shadow-md p-6 space-y-4 animate-in fade-in">
                <div className="flex justify-between items-center border-b border-zinc-100 pb-2">
                  <h3 className="font-serif font-bold text-zinc-900">
                    {editingCategory.id ? 'Edit Category' : 'Create Category'}
                  </h3>
                  <button type="button" onClick={() => setEditingCategory(null)} className="text-zinc-400 hover:text-zinc-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      value={editingCategory.title || ''}
                      onChange={e => setEditingCategory({ ...editingCategory, title: e.target.value })}
                      placeholder="e.g. CA Final New Syllabus"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Level Association</label>
                    <select
                      value={editingCategory.level || ''}
                      onChange={e => setEditingCategory({ ...editingCategory, level: e.target.value ? (e.target.value as CALevel) : undefined })}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs bg-white"
                    >
                      <option value="">General / None</option>
                      <option value="CA Final">CA Final</option>
                      <option value="CA Intermediate">CA Intermediate</option>
                      <option value="CA Foundation">CA Foundation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Badge Tag</label>
                    <input
                      type="text"
                      value={editingCategory.badge || ''}
                      onChange={e => setEditingCategory({ ...editingCategory, badge: e.target.value })}
                      placeholder="e.g. POPULAR, 35% OFF"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-100">
                  <Button variant="outline" size="sm" type="button" onClick={() => setEditingCategory(null)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit">
                    Save Category
                  </Button>
                </div>
              </form>
            )}

            {/* List */}
            <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
              {categories.map((cat, idx) => (
                <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-zinc-50">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs text-zinc-400 font-bold">#{cat.order || idx + 1}</span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-zinc-900">{cat.title}</span>
                        {cat.level && (
                          <span className="text-[10px] bg-zinc-100 text-zinc-700 font-semibold px-2 py-0.5 rounded">
                            {cat.level}
                          </span>
                        )}
                        {cat.badge && (
                          <span className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded">
                            {cat.badge}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-zinc-400">/{cat.slug}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditingCategory(cat)}
                      leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-2 text-zinc-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Subjects Directory */}
        {activeTab === 'subjects' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-lg font-bold text-zinc-900">
                Course Subjects Configuration
              </h2>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setEditingSubject({
                  name: '',
                  code: '',
                  level: 'CA Final',
                  description: '',
                  order: subjects.length + 1,
                  active: true
                })}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Subject
              </Button>
            </div>

            {/* Subject Form */}
            {editingSubject && (
              <form onSubmit={handleSaveSubject} className="bg-white rounded-2xl border border-indigo-200 shadow-md p-6 space-y-4 animate-in fade-in">
                <div className="flex justify-between items-center border-b border-zinc-100 pb-2">
                  <h3 className="font-serif font-bold text-zinc-900">
                    {editingSubject.id ? 'Edit Subject' : 'Add Subject'}
                  </h3>
                  <button type="button" onClick={() => setEditingSubject(null)} className="text-zinc-400 hover:text-zinc-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Subject Name *</label>
                    <input
                      type="text"
                      required
                      value={editingSubject.name || ''}
                      onChange={e => setEditingSubject({ ...editingSubject, name: e.target.value })}
                      placeholder="e.g. Financial Reporting"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">Subject Code *</label>
                    <input
                      type="text"
                      required
                      value={editingSubject.code || ''}
                      onChange={e => setEditingSubject({ ...editingSubject, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. FR, AFM, AUDIT, DT"
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-zinc-700 mb-1">CA Level *</label>
                    <select
                      value={editingSubject.level || 'CA Final'}
                      onChange={e => setEditingSubject({ ...editingSubject, level: e.target.value as CALevel })}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs bg-white"
                    >
                      <option value="CA Final">CA Final</option>
                      <option value="CA Intermediate">CA Intermediate</option>
                      <option value="CA Foundation">CA Foundation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Description (Optional)</label>
                  <input
                    type="text"
                    value={editingSubject.description || ''}
                    onChange={e => setEditingSubject({ ...editingSubject, description: e.target.value })}
                    placeholder="Short description or syllabus highlights"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-100">
                  <Button variant="outline" size="sm" type="button" onClick={() => setEditingSubject(null)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit">
                    Save Subject
                  </Button>
                </div>
              </form>
            )}

            {/* List */}
            <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100">
              {subjects.map((sub, idx) => (
                <div key={sub.id} className="p-4 flex items-center justify-between hover:bg-zinc-50">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-zinc-900 text-amber-400 flex items-center justify-center font-mono font-bold text-xs">
                      {sub.code}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-zinc-900">{sub.name}</span>
                        <span className="text-[10px] bg-zinc-100 text-zinc-700 font-semibold px-2 py-0.5 rounded">
                          {sub.level}
                        </span>
                      </div>
                      {sub.description && (
                        <p className="text-xs text-zinc-500 mt-0.5">{sub.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditingSubject(sub)}
                      leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => handleDeleteSubject(sub.id)}
                      className="p-2 text-zinc-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Homepage Hero Config */}
        {activeTab === 'hero' && (
          <form onSubmit={handleSaveHero} className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-zinc-900 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-amber-500" />
                Homepage Hero Banner Configuration
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Customize main tagline, callouts, and background visual settings
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Badge Callout</label>
                <input
                  type="text"
                  value={heroBanner.badgeText || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, badgeText: e.target.value })}
                  placeholder="e.g. 🔥 ICAI MAY / NOV 2027 NEW SCHEME BATCHES"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Highlight Word (Golden Serif)</label>
                <input
                  type="text"
                  value={heroBanner.highlightText || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, highlightText: e.target.value })}
                  placeholder="e.g. Master CA Exams"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={heroBanner.title || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, title: e.target.value })}
                  placeholder="Master CA Exams with India's Renowned Faculty Mentors"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Subtitle Description</label>
                <textarea
                  rows={2}
                  value={heroBanner.subtitle || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Primary Button Text</label>
                <input
                  type="text"
                  value={heroBanner.primaryBtnText || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, primaryBtnText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Secondary Button Text</label>
                <input
                  type="text"
                  value={heroBanner.secondaryBtnText || ''}
                  onChange={e => setHeroBanner({ ...heroBanner, secondaryBtnText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-zinc-100">
              <Button type="submit" variant="primary" leftIcon={<Save className="w-4 h-4" />}>
                Save Hero Banner
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
