import React, { useState } from 'react';
import { 
  Layers, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  X, 
  CheckCircle2, 
  ArrowLeft,
  Sparkles,
  Tag,
  Clock,
  Check
} from 'lucide-react';
import { PageView, Combo, CALevel, CourseMode, ProductAvailability } from '../../types';
import { DataService } from '../../services/dataService';
import { ProductBadge, AvailabilityBadge } from '../../components/ui/Badge';

interface ManageCombosPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

const PRESET_BADGES = [
  'Most Popular',
  'Best Value',
  'Biggest Discount',
  'Fast Track',
  'Recommended',
  'New',
  'Limited Offer',
  'Popular Faculty',
  'Best Seller',
];

const PRESET_TAGS = [
  'Group 1 Combo',
  'Group 2 Combo',
  'Both Groups',
  'Top Ranked Faculty',
  'Exam Oriented',
  'Full Syllabus',
  'Includes Test Series',
  'Books Included'
];

const PRESET_BEST_FOR = [
  'Best for both groups in one go',
  'Best for group 1 preparation',
  'Best for maximum bundle savings',
  'Best for working students needing flexible validity',
  'Best for comprehensive revision'
];

export const ManageCombosPage: React.FC<ManageCombosPageProps> = ({ onNavigate }) => {
  const [combos, setCombos] = useState<Combo[]>(DataService.getCombos());
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<Combo | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Combo>>({
    comboName: '',
    level: 'CA Final',
    facultyName: 'CA Praveen Sharma & CA Atul Agarwal',
    subjects: ['Financial Reporting', 'Advanced Financial Management'],
    includedCourses: ['FR Regular Batch (Praveen Sharma)', 'AFM Regular Batch (Atul Agarwal)'],
    attempt: 'May 2026 / Nov 2026',
    mode: 'Google Drive',
    validity: '12 Months',
    views: '1.8 Views',
    mrp: 26000,
    partnerPrice: 19999,
    booksIncluded: 'Complete set of 8 physical books delivered by courier.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    badges: ['Best Value', 'Recommended'],
    tags: ['Group 1 Combo', 'Books Included'],
    bestFor: ['Best for maximum bundle savings'],
    availability: 'Available',
    offerActive: false,
    offerPrice: 18499,
  });

  const [subjectsInput, setSubjectsInput] = useState('');
  const [includedCoursesInput, setIncludedCoursesInput] = useState('');
  const [customBadgeInput, setCustomBadgeInput] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [customBestForInput, setCustomBestForInput] = useState('');

  const refreshCombos = () => {
    setCombos(DataService.getCombos());
  };

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingCombo(null);
    setFormData({
      comboName: '',
      level: 'CA Final',
      facultyName: '',
      subjects: ['Financial Reporting', 'Advanced Financial Management'],
      includedCourses: ['FR Regular Batch', 'AFM Regular Batch'],
      attempt: 'May 2026 / Nov 2026',
      mode: 'Google Drive',
      validity: '12 Months',
      views: '1.8 Views',
      mrp: 26000,
      partnerPrice: 19999,
      booksIncluded: 'Complete set of physical hardcopy books included.',
      imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80',
      active: true,
      featured: true,
      badges: ['Best Value'],
      tags: ['Group 1 Combo'],
      bestFor: ['Best for maximum bundle savings'],
      availability: 'Available',
      offerActive: false,
      offerPrice: 18499,
    });
    setSubjectsInput('Financial Reporting, Advanced Financial Management');
    setIncludedCoursesInput('FR Regular Batch\nAFM Regular Batch');
    setCustomBadgeInput('');
    setCustomTagInput('');
    setCustomBestForInput('');
    setModalOpen(true);
  };

  const handleOpenEdit = (combo: Combo) => {
    setEditingCombo(combo);
    setFormData({
      ...combo,
      badges: combo.badges || [],
      tags: combo.tags || [],
      bestFor: combo.bestFor || [],
      availability: combo.availability || 'Available',
    });
    setSubjectsInput(combo.subjects.join(', '));
    setIncludedCoursesInput(combo.includedCourses.join('\n'));
    setCustomBadgeInput('');
    setCustomTagInput('');
    setCustomBestForInput('');
    setModalOpen(true);
  };

  const handleDelete = (comboId: string) => {
    if (window.confirm('Delete this combo package from the catalogue?')) {
      DataService.deleteCombo(comboId);
      refreshCombos();
      showNotification('Combo package deleted.');
    }
  };

  const toggleBadge = (b: string) => {
    const current = formData.badges || [];
    if (current.includes(b)) {
      setFormData({ ...formData, badges: current.filter(x => x !== b) });
    } else {
      setFormData({ ...formData, badges: [...current, b] });
    }
  };

  const addCustomBadge = () => {
    if (!customBadgeInput.trim()) return;
    const b = customBadgeInput.trim();
    const current = formData.badges || [];
    if (!current.includes(b)) {
      setFormData({ ...formData, badges: [...current, b] });
    }
    setCustomBadgeInput('');
  };

  const toggleTag = (t: string) => {
    const current = formData.tags || [];
    if (current.includes(t)) {
      setFormData({ ...formData, tags: current.filter(x => x !== t) });
    } else {
      setFormData({ ...formData, tags: [...current, t] });
    }
  };

  const addCustomTag = () => {
    if (!customTagInput.trim()) return;
    const t = customTagInput.trim();
    const current = formData.tags || [];
    if (!current.includes(t)) {
      setFormData({ ...formData, tags: [...current, t] });
    }
    setCustomTagInput('');
  };

  const toggleBestFor = (bf: string) => {
    const current = formData.bestFor || [];
    if (current.includes(bf)) {
      setFormData({ ...formData, bestFor: current.filter(x => x !== bf) });
    } else {
      setFormData({ ...formData, bestFor: [...current, bf] });
    }
  };

  const addCustomBestFor = () => {
    if (!customBestForInput.trim()) return;
    const bf = customBestForInput.trim();
    const current = formData.bestFor || [];
    if (!current.includes(bf)) {
      setFormData({ ...formData, bestFor: [...current, bf] });
    }
    setCustomBestForInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const mrp = Number(formData.mrp) || 10000;
    const partnerPrice = Number(formData.partnerPrice) || 8000;
    const discountAmount = Math.max(0, mrp - partnerPrice);
    const discountPercentage = Math.round((discountAmount / mrp) * 100);

    const subjectsArr = subjectsInput.split(',').map(s => s.trim()).filter(Boolean);
    const includedArr = includedCoursesInput.includes('\n') 
      ? includedCoursesInput.split('\n').map(s => s.trim()).filter(Boolean)
      : includedCoursesInput.split(',').map(s => s.trim()).filter(Boolean);

    const payload = {
      ...formData,
      subjects: subjectsArr,
      includedCourses: includedArr,
      mrp,
      partnerPrice,
      discountAmount,
      discountPercentage,
    } as any;

    if (editingCombo) {
      DataService.updateCombo(editingCombo.comboId, payload);
      showNotification('Combo package updated.');
    } else {
      DataService.addCombo(payload);
      showNotification('New combo package created.');
    }

    setModalOpen(false);
    refreshCombos();
  };

  const filteredCombos = combos.filter(cb => {
    if (levelFilter !== 'All' && cb.level !== levelFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = cb.comboName.toLowerCase().includes(q);
      const matchFac = cb.facultyName.toLowerCase().includes(q);
      const matchBadge = cb.badges?.some(b => b.toLowerCase().includes(q));
      const matchTag = cb.tags?.some(t => t.toLowerCase().includes(q));
      if (!matchName && !matchFac && !matchBadge && !matchTag) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Suite</span>
          </button>
          <h1 className="text-3xl font-serif font-bold text-zinc-900">
            Manage CA Combo Packages
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-sans">
            Multi-subject group packages • Configure bundled discounts, badges, tags, and partner savings.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Combo</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search combo packages, faculty, or tags..."
            className="w-full bg-zinc-50 text-zinc-900 pl-9 pr-4 py-2 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-zinc-800"
          />
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs font-medium text-zinc-500 mr-1">Level:</span>
          {['All', 'CA Final', 'CA Intermediate', 'CA Foundation'].map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                levelFilter === lvl 
                  ? 'bg-zinc-900 text-white' 
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {lvl.replace('CA ', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Combos Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-50 text-zinc-700 font-semibold border-b border-zinc-200">
              <tr>
                <th className="p-3.5 font-serif">Combo Package Name</th>
                <th className="p-3.5">Faculty Panel</th>
                <th className="p-3.5">Level</th>
                <th className="p-3.5">Badges & Tags</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Combined MRP</th>
                <th className="p-3.5">Partner Bundle Price</th>
                <th className="p-3.5">Discount Savings</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredCombos.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-400 font-sans">
                    No combo packages match your search filter.
                  </td>
                </tr>
              ) : (
                filteredCombos.map(cb => (
                  <tr key={cb.comboId} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="p-3.5 font-medium text-zinc-900 max-w-xs">
                      <div className="flex items-center space-x-2.5">
                        <img src={cb.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-zinc-200 bg-zinc-100" />
                        <div className="truncate">
                          <span className="block font-serif font-bold text-zinc-900 truncate">{cb.comboName}</span>
                          <span className="text-[10px] text-zinc-500 font-sans">{cb.includedCourses.length} Subjects Bundled</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-zinc-800">{cb.facultyName}</td>
                    <td className="p-3.5">
                      <span className="bg-zinc-100 text-zinc-800 font-medium px-2 py-0.5 rounded text-[10px] border border-zinc-200">
                        {cb.level}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {cb.badges && cb.badges.length > 0 ? (
                          cb.badges.map(b => (
                            <ProductBadge key={b} badge={b} size="sm" />
                          ))
                        ) : (
                          <span className="text-zinc-400 text-[10px] italic">No badges</span>
                        )}
                        {cb.tags && cb.tags.slice(0, 2).map(t => (
                          <span key={t} className="text-[9px] bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded font-medium">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <AvailabilityBadge availability={cb.availability || 'Available'} />
                    </td>
                    <td className="p-3.5 text-zinc-400 line-through font-sans">₹{cb.mrp.toLocaleString('en-IN')}</td>
                    <td className="p-3.5 font-bold text-zinc-900 font-sans">₹{cb.partnerPrice.toLocaleString('en-IN')}</td>
                    <td className="p-3.5">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                        Save ₹{cb.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(cb)}
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg cursor-pointer"
                        title="Edit Combo"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(cb.comboId)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete Combo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-zinc-900">
                  {editingCombo ? 'Edit Combo Package' : 'Create New Combo Package'}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Configure bundled pricing, faculty mentors, badges, and recommendations.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Combo Package Name *</label>
                <input
                  type="text"
                  required
                  value={formData.comboName}
                  onChange={e => setFormData({ ...formData, comboName: e.target.value })}
                  placeholder="e.g. CA Final Group 1 Mega Combo (FR + AFM + Audit)"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">CA Level</label>
                  <select
                    value={formData.level}
                    onChange={e => setFormData({ ...formData, level: e.target.value as CALevel })}
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  >
                    <option value="CA Final">CA Final</option>
                    <option value="CA Intermediate">CA Intermediate</option>
                    <option value="CA Foundation">CA Foundation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Faculty Panel Mentors *</label>
                  <input
                    type="text"
                    required
                    value={formData.facultyName}
                    onChange={e => setFormData({ ...formData, facultyName: e.target.value })}
                    placeholder="e.g. CA Praveen Sharma, CA BB Sir & CA Vishal Bhattad"
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  />
                </div>
              </div>

              {/* Badges Section */}
              <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-900 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                    Marketplace Badges
                  </label>
                  <span className="text-[10px] text-zinc-500">Select multiple or add custom</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BADGES.map(badge => {
                    const isSelected = (formData.badges || []).includes(badge);
                    return (
                      <button
                        type="button"
                        key={badge}
                        onClick={() => toggleBadge(badge)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                          isSelected
                            ? 'bg-amber-400 text-zinc-950 border-amber-400 font-bold shadow-xs'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-zinc-950" />}
                        <span>{badge}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    value={customBadgeInput}
                    onChange={e => setCustomBadgeInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomBadge(); } }}
                    placeholder="Type custom badge & press Enter..."
                    className="flex-1 bg-white text-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomBadge}
                    className="px-3 py-1.5 bg-zinc-900 text-white rounded-lg font-medium cursor-pointer text-xs"
                  >
                    Add Badge
                  </button>
                </div>
              </div>

              {/* Tags Section */}
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-900 flex items-center">
                    <Tag className="w-3.5 h-3.5 mr-1.5 text-zinc-600" />
                    Combo Filter Tags
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TAGS.map(tag => {
                    const isSelected = (formData.tags || []).includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center space-x-1 ${
                          isSelected
                            ? 'bg-zinc-900 text-white border-zinc-900 font-semibold'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                        <span>#{tag}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={e => setCustomTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomTag(); } }}
                    placeholder="Type custom tag & press Enter..."
                    className="flex-1 bg-white text-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomTag}
                    className="px-3 py-1.5 bg-zinc-900 text-white rounded-lg font-medium cursor-pointer text-xs"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              {/* Best For Section */}
              <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-900 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                    "Best For" Recommendations
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BEST_FOR.map(bf => {
                    const isSelected = (formData.bestFor || []).includes(bf);
                    return (
                      <button
                        type="button"
                        key={bf}
                        onClick={() => toggleBestFor(bf)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center space-x-1 ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                        <span>{bf}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    value={customBestForInput}
                    onChange={e => setCustomBestForInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomBestFor(); } }}
                    placeholder="Type recommendation..."
                    className="flex-1 bg-white text-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomBestFor}
                    className="px-3 py-1.5 bg-zinc-900 text-white rounded-lg font-medium cursor-pointer text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Included Subjects (Comma separated)</label>
                <input
                  type="text"
                  value={subjectsInput}
                  onChange={e => setSubjectsInput(e.target.value)}
                  placeholder="Financial Reporting, Advanced Financial Management, Audit"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Included Courses In Detail (One per line)</label>
                <textarea
                  rows={3}
                  value={includedCoursesInput}
                  onChange={e => setIncludedCoursesInput(e.target.value)}
                  placeholder="FR Regular Batch (Praveen Sharma)&#10;AFM Regular Batch (Atul Agarwal)&#10;Audit Regular Batch (Kapil Goyal)"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-mono text-[11px] focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Availability State</label>
                  <select
                    value={formData.availability || 'Available'}
                    onChange={e => setFormData({ ...formData, availability: e.target.value as ProductAvailability })}
                    className="w-full bg-zinc-50 text-zinc-900 p-2 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  >
                    <option value="Available">Available (In Stock)</option>
                    <option value="Coming Soon">Coming Soon (Pre-Order)</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Temporarily Unavailable">Temporarily Unavailable</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Delivery Mode</label>
                  <input
                    type="text"
                    value={formData.mode}
                    onChange={e => setFormData({ ...formData, mode: e.target.value as CourseMode })}
                    className="w-full bg-zinc-50 text-zinc-900 p-2 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Validity</label>
                  <input
                    type="text"
                    value={formData.validity}
                    onChange={e => setFormData({ ...formData, validity: e.target.value })}
                    className="w-full bg-zinc-50 text-zinc-900 p-2 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-2 gap-4 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Combined MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full bg-white text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-bold font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-900 block">Partner Bundle Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.partnerPrice}
                    onChange={e => setFormData({ ...formData, partnerPrice: Number(e.target.value) })}
                    className="w-full bg-white text-zinc-900 p-2.5 rounded-xl border border-zinc-300 font-bold font-sans"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-semibold shadow-xs cursor-pointer"
                >
                  {editingCombo ? 'Save Changes' : 'Create Combo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

