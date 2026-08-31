import React, { useState, useEffect, useMemo } from 'react';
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
  Check,
  Copy,
  CheckSquare,
  Square,
  Eye,
  EyeOff,
  Star,
  Archive,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  AlertCircle
} from 'lucide-react';
import { PageView, Combo, CALevel, CourseMode, ProductAvailability } from '../../types';
import { DataService } from '../../services/dataService';
import { AuditService } from '../../services/auditService';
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
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('All');
  const [activeFilter, setActiveFilter] = useState<string>('All');

  // Sorting & Pagination
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'discount' | 'updated'>('updated');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkConfirmAction, setBulkConfirmAction] = useState<string | null>(null);

  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<Combo | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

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

  useEffect(() => {
    const unsub = DataService.subscribeToData(refreshCombos);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingCombo(null);
    setFormData({
      comboName: '',
      level: 'CA Final',
      facultyName: 'CA Praveen Sharma & CA Atul Agarwal',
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

  const handleDuplicate = (combo: Combo) => {
    const duplicated: Combo = {
      ...combo,
      comboId: `cmb_${Date.now()}`,
      comboName: `${combo.comboName} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    DataService.addCombo(duplicated as any);
    refreshCombos();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: 'COMBO_DUPLICATED',
      entityType: 'COMBO',
      entityId: duplicated.comboId,
      details: `Duplicated combo package from ${combo.comboId} to ${duplicated.comboId}`
    });
    showNotification(`Duplicated combo package as "${duplicated.comboName}".`);
  };

  const handleToggleActive = (combo: Combo) => {
    const nextActive = !combo.active;
    DataService.updateCombo(combo.comboId, { active: nextActive });
    refreshCombos();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: nextActive ? 'COMBO_ACTIVATED' : 'COMBO_DEACTIVATED',
      entityType: 'COMBO',
      entityId: combo.comboId,
      details: `${combo.comboName} active state toggled to ${nextActive}`
    });
    showNotification(`Combo package marked as ${nextActive ? 'Active' : 'Inactive'}.`);
  };

  const handleToggleFeatured = (combo: Combo) => {
    const nextFeatured = !combo.featured;
    DataService.updateCombo(combo.comboId, { featured: nextFeatured });
    refreshCombos();
    showNotification(`Combo package ${nextFeatured ? 'featured on storefront' : 'unfeatured'}.`);
  };

  const handleDelete = (comboId: string) => {
    if (window.confirm('Delete this combo package from the catalogue?')) {
      DataService.deleteCombo(comboId);
      refreshCombos();
      AuditService.logAudit({
        actorId: 'admin_1',
        actorName: 'Administrator',
        actorRole: 'SUPER_ADMIN',
        action: 'COMBO_DELETED',
        entityType: 'COMBO',
        entityId: comboId,
        details: `Deleted combo package ${comboId}`
      });
      showNotification('Combo package deleted.');
    }
  };

  // Bulk Operations
  const handleSelectAll = () => {
    if (selectedIds.length === paginatedCombos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedCombos.map(c => c.comboId));
    }
  };

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const executeBulkAction = (action: string) => {
    if (selectedIds.length === 0) return;

    selectedIds.forEach(id => {
      if (action === 'activate') {
        DataService.updateCombo(id, { active: true });
      } else if (action === 'deactivate') {
        DataService.updateCombo(id, { active: false });
      } else if (action === 'feature') {
        DataService.updateCombo(id, { featured: true });
      } else if (action === 'unfeature') {
        DataService.updateCombo(id, { featured: false });
      } else if (action === 'archive') {
        DataService.updateCombo(id, { active: false, availability: 'Temporarily Unavailable' });
      }
    });

    showNotification(`Bulk action applied to ${selectedIds.length} combo packages.`);
    setSelectedIds([]);
    setBulkConfirmAction(null);
    refreshCombos();
  };

  // Badges / Tags Helpers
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

  // Filtered Combos
  const filteredCombos = useMemo(() => {
    return combos.filter(cb => {
      if (levelFilter !== 'All' && cb.level !== levelFilter) return false;
      if (availabilityFilter !== 'All' && cb.availability !== availabilityFilter) return false;
      if (activeFilter === 'Active' && !cb.active) return false;
      if (activeFilter === 'Inactive' && cb.active) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = cb.comboName.toLowerCase().includes(q);
        const matchFac = cb.facultyName?.toLowerCase().includes(q);
        const matchBadge = cb.badges?.some(b => b.toLowerCase().includes(q));
        const matchTag = cb.tags?.some(t => t.toLowerCase().includes(q));
        if (!matchName && !matchFac && !matchBadge && !matchTag) return false;
      }
      return true;
    });
  }, [combos, levelFilter, availabilityFilter, activeFilter, search]);

  // Sorted Combos
  const sortedCombos = useMemo(() => {
    return [...filteredCombos].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.comboName.localeCompare(b.comboName);
      } else if (sortBy === 'price') {
        comparison = a.partnerPrice - b.partnerPrice;
      } else if (sortBy === 'discount') {
        comparison = (b.discountPercentage || 0) - (a.discountPercentage || 0);
      } else {
        comparison = new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredCombos, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedCombos.length / itemsPerPage) || 1;
  const paginatedCombos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedCombos.slice(start, start + itemsPerPage);
  }, [sortedCombos, currentPage]);

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Combo Package Master</h2>
          <p className="text-xs text-slate-400">
            Curate multi-subject group packages, bundled savings, faculty panels, and combined physical book deliveries.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Combo</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search combo packages, faculty, or tags..."
              className="w-full bg-slate-950/70 border border-slate-700 text-white pl-9 pr-4 py-2 rounded-xl text-xs focus:border-indigo-500 focus:outline-hidden"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto">
            {['All', 'CA Final', 'CA Intermediate', 'CA Foundation'].map(lvl => (
              <button
                key={lvl}
                onClick={() => { setLevelFilter(lvl); setCurrentPage(1); }}
                className={`px-3 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                  levelFilter === lvl 
                    ? 'bg-indigo-600 text-white font-bold' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {lvl.replace('CA ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Availability</label>
            <select
              value={availabilityFilter}
              onChange={e => { setAvailabilityFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Coming Soon">Coming Soon</option>
              <option value="Temporarily Unavailable">Temporarily Unavailable</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Active State</label>
            <select
              value={activeFilter}
              onChange={e => { setActiveFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All States</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Operations Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-indigo-950/80 border border-indigo-700/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2 text-indigo-200 font-medium">
            <CheckSquare className="w-4 h-4 text-indigo-400" />
            <span><strong>{selectedIds.length}</strong> combo bundles selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setBulkConfirmAction('activate')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer transition-colors"
            >
              Activate
            </button>
            <button
              onClick={() => setBulkConfirmAction('deactivate')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg cursor-pointer transition-colors"
            >
              Deactivate
            </button>
            <button
              onClick={() => setBulkConfirmAction('feature')}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg cursor-pointer transition-colors"
            >
              Feature
            </button>
            <button
              onClick={() => setBulkConfirmAction('unfeature')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg cursor-pointer transition-colors"
            >
              Unfeature
            </button>
            <button
              onClick={() => setBulkConfirmAction('archive')}
              className="px-3 py-1.5 bg-rose-900/80 hover:bg-rose-800 text-rose-200 font-bold rounded-lg cursor-pointer transition-colors"
            >
              Archive
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 bg-slate-900 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Bulk Action Confirmation Modal */}
      {bulkConfirmAction && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-base text-white">Confirm Bulk Action</h3>
            </div>
            <p className="text-xs text-slate-300">
              Are you sure you want to <strong>{bulkConfirmAction.toUpperCase()}</strong> {selectedIds.length} selected combo bundles?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setBulkConfirmAction(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => executeBulkAction(bulkConfirmAction)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Combos Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5 w-10 text-center">
                  <button 
                    onClick={handleSelectAll}
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    {selectedIds.length > 0 && selectedIds.length === paginatedCombos.length ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-3.5">
                  <button 
                    onClick={() => toggleSort('name')}
                    className="flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    <span>Combo Package Name</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </button>
                </th>
                <th className="p-3.5">Faculty Panel</th>
                <th className="p-3.5">Level</th>
                <th className="p-3.5">Badges & Tags</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">
                  <button 
                    onClick={() => toggleSort('price')}
                    className="flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    <span>Combined MRP / Partner Price</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </button>
                </th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {paginatedCombos.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-500">
                    No combo packages match your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedCombos.map(cb => {
                  const isSelected = selectedIds.includes(cb.comboId);
                  return (
                    <tr 
                      key={cb.comboId} 
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-indigo-950/20' : ''
                      } ${!cb.active ? 'opacity-60' : ''}`}
                    >
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => handleToggleSelect(cb.comboId)}
                          className="cursor-pointer text-slate-400 hover:text-white"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="p-3.5 font-medium text-white max-w-xs">
                        <div className="flex items-center gap-3">
                          <img 
                            src={cb.imageUrl} 
                            alt="" 
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-700 bg-slate-800" 
                          />
                          <div className="truncate">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white truncate">{cb.comboName}</span>
                              {cb.featured && (
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block truncate">
                              {cb.includedCourses.length} Subjects Bundled • {cb.mode}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 font-medium text-slate-200">{cb.facultyName}</td>
                      <td className="p-3.5">
                        <span className="bg-slate-800 text-slate-200 font-medium px-2 py-0.5 rounded text-[10px] border border-slate-700">
                          {cb.level}
                        </span>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <div className="flex flex-wrap gap-1">
                          {cb.badges && cb.badges.length > 0 ? (
                            cb.badges.slice(0, 2).map(b => (
                              <ProductBadge key={b} badge={b} size="sm" />
                            ))
                          ) : (
                            <span className="text-slate-500 text-[10px] italic">No badges</span>
                          )}
                          {cb.tags && cb.tags.slice(0, 1).map(t => (
                            <span key={t} className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="space-y-1">
                          <AvailabilityBadge availability={cb.availability || 'Available'} />
                          <span className={`text-[10px] font-bold block ${cb.active ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {cb.active ? '● Active' : '○ Inactive'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="text-slate-500 line-through text-[11px] block">₹{cb.mrp.toLocaleString('en-IN')}</span>
                        <span className="font-bold text-white text-xs">₹{cb.partnerPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] text-emerald-400 font-semibold block">Save ₹{cb.discountAmount.toLocaleString('en-IN')}</span>
                      </td>
                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleFeatured(cb)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            cb.featured 
                              ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' 
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                          }`}
                          title={cb.featured ? 'Unfeature' : 'Feature on Home'}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(cb)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            cb.active 
                              ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20' 
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                          }`}
                          title={cb.active ? 'Deactivate' : 'Activate'}
                        >
                          {cb.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDuplicate(cb)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                          title="Duplicate Combo"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(cb)}
                          className="p-1.5 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg cursor-pointer transition-colors"
                          title="Edit Combo"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cb.comboId)}
                          className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                          title="Delete Combo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing <strong>{sortedCombos.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, sortedCombos.length)}</strong> of <strong>{sortedCombos.length}</strong> combos
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 py-1 font-semibold text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Combo Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-800 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingCombo ? 'Edit Combo Package' : 'Create New Combo Package'}
                </h3>
                <p className="text-xs text-slate-400">
                  Configure bundled subject courses, mentor panels, combined pricing, and book delivery notes.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              {/* Combo Name */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Combo Bundle Name *</label>
                <input
                  type="text"
                  required
                  value={formData.comboName}
                  onChange={e => setFormData({ ...formData, comboName: e.target.value })}
                  placeholder="e.g. CA Final Group 1 Mega Combo (FR + AFM + Audit)"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Faculty Panel & Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Faculty Panel *</label>
                  <input
                    type="text"
                    required
                    value={formData.facultyName}
                    onChange={e => setFormData({ ...formData, facultyName: e.target.value })}
                    placeholder="e.g. CA Praveen Sharma & CA Atul Agarwal"
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">CA Level *</label>
                  <select
                    value={formData.level}
                    onChange={e => setFormData({ ...formData, level: e.target.value as CALevel })}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                  >
                    <option value="CA Final">CA Final</option>
                    <option value="CA Intermediate">CA Intermediate</option>
                    <option value="CA Foundation">CA Foundation</option>
                  </select>
                </div>
              </div>

              {/* Subjects & Included Courses */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Included Subjects (Comma-separated) *</label>
                <input
                  type="text"
                  required
                  value={subjectsInput}
                  onChange={e => setSubjectsInput(e.target.value)}
                  placeholder="e.g. Financial Reporting, Advanced Financial Management, Audit"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Included Batch Modules (One per line) *</label>
                <textarea
                  rows={3}
                  required
                  value={includedCoursesInput}
                  onChange={e => setIncludedCoursesInput(e.target.value)}
                  placeholder="e.g. FR Regular Batch (Praveen Sharma)&#10;AFM Regular Batch (Atul Agarwal)"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden font-mono text-[11px]"
                />
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Delivery Mode</label>
                  <select
                    value={formData.mode}
                    onChange={e => setFormData({ ...formData, mode: e.target.value as CourseMode })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  >
                    <option value="Google Drive">Google Drive</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Pen Drive">Pen Drive</option>
                    <option value="Live Stream">Live Stream</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Availability State</label>
                  <select
                    value={formData.availability || 'Available'}
                    onChange={e => setFormData({ ...formData, availability: e.target.value as ProductAvailability })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  >
                    <option value="Available">Available</option>
                    <option value="Coming Soon">Coming Soon</option>
                    <option value="Temporarily Unavailable">Temporarily Unavailable</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Target Attempt</label>
                  <input
                    type="text"
                    value={formData.attempt}
                    onChange={e => setFormData({ ...formData, attempt: e.target.value })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Validity</label>
                  <input
                    type="text"
                    value={formData.validity}
                    onChange={e => setFormData({ ...formData, validity: e.target.value })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Combined Total MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full bg-slate-900 text-white p-2.5 rounded-xl border border-slate-700 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-indigo-300 block">Partner Bundle Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.partnerPrice}
                    onChange={e => setFormData({ ...formData, partnerPrice: Number(e.target.value) })}
                    className="w-full bg-slate-900 text-white p-2.5 rounded-xl border border-indigo-500/50 font-bold"
                  />
                </div>
              </div>

              {/* Badges Section */}
              <div className="bg-amber-950/20 p-4 rounded-xl border border-amber-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-amber-200 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                    Marketplace Badges
                  </label>
                  <span className="text-[10px] text-slate-400">Select multiple or add custom</span>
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
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-slate-950" />}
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
                    className="flex-1 bg-slate-950 text-white px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomBadge}
                    className="px-3 py-1.5 bg-slate-800 text-slate-200 rounded-lg font-medium cursor-pointer text-xs hover:bg-slate-700"
                  >
                    Add Badge
                  </button>
                </div>
              </div>

              {/* Books Included */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Physical Books & Delivery Details</label>
                <input
                  type="text"
                  value={formData.booksIncluded}
                  onChange={e => setFormData({ ...formData, booksIncluded: e.target.value })}
                  placeholder="e.g. Complete set of 8 multi-colored textbooks couriered across India"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              {/* Image URL */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Combo Thumbnail Image URL</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center space-x-6 pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded text-indigo-600"
                  />
                  <span className="font-semibold text-slate-300">Feature on Storefront Homepage</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={e => setFormData({ ...formData, active: e.target.checked })}
                    className="rounded text-emerald-600"
                  />
                  <span className="font-semibold text-slate-300">Bundle Active (Published)</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-900/30 cursor-pointer"
                >
                  {editingCombo ? 'Save Changes' : 'Create Combo Bundle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
