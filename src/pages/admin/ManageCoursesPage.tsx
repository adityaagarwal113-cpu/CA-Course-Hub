import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  X, 
  CheckCircle2, 
  ArrowLeft,
  Sparkles,
  DollarSign,
  AlertCircle,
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
  Filter,
  ArrowUpDown,
  Globe,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { PageView, Course, CALevel, CourseMode, CourseType, ProductAvailability } from '../../types';
import { DataService } from '../../services/dataService';
import { AuditService } from '../../services/auditService';
import { ProductBadge, AvailabilityBadge } from '../../components/ui/Badge';

interface ManageCoursesPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  editCourseId?: string;
  isCreating?: boolean;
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
  'Budget Friendly',
  'Fast Revision',
  'Top Rated',
  'Exam Oriented',
  'Comprehensive',
  'Ranker Choice',
  'Full Syllabus',
  'Includes Test Series',
  'Colored Notes'
];

const PRESET_BEST_FOR = [
  'Best for first attempt',
  'Best for fast revision',
  'Best for working students',
  'Best for repeat attempt',
  'Best for non-maths students',
  'Best for deep conceptual clarity'
];

export const ManageCoursesPage: React.FC<ManageCoursesPageProps> = ({ 
  onNavigate, 
  editCourseId,
  isCreating 
}) => {
  const [courses, setCourses] = useState<Course[]>(DataService.getCourses());
  const faculties = DataService.getFaculties();
  const providers = DataService.getProviders();

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [providerFilter, setProviderFilter] = useState<string>('All');
  const [facultyFilter, setFacultyFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('All');
  const [courseTypeFilter, setCourseTypeFilter] = useState<string>('All');
  const [activeFilter, setActiveFilter] = useState<string>('All');

  // Sorting & Pagination State
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'created' | 'updated' | 'discount'>('updated');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selection & Bulk Action State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkConfirmAction, setBulkConfirmAction] = useState<string | null>(null);

  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Course>>({
    courseName: '',
    subject: '',
    facultyId: faculties[0]?.facultyId || '',
    facultyName: faculties[0]?.facultyName || '',
    providerId: providers[0]?.providerId || '',
    providerName: providers[0]?.providerName || '',
    level: 'CA Final',
    attempt: 'May 2026 / Nov 2026',
    mode: 'Google Drive',
    views: '1.5 Views',
    validity: '12 Months',
    mrp: 8000,
    partnerPrice: 6500,
    courseType: 'Regular',
    description: '',
    booksIncluded: 'Full set of multi-colored physical textbooks delivered by courier.',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
    providerCourseUrl: '',
    seoTitle: '',
    seoDescription: '',
    featured: false,
    active: true,
    badges: ['Recommended'],
    tags: ['Exam Oriented', 'Full Syllabus'],
    bestFor: ['Best for first attempt'],
    availability: 'Available',
    offerActive: false,
    offerPrice: 5999,
  });

  const [customBadgeInput, setCustomBadgeInput] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [customBestForInput, setCustomBestForInput] = useState('');

  const refreshCourses = () => {
    setCourses(DataService.getCourses());
  };

  useEffect(() => {
    const unsub = DataService.subscribeToData(refreshCourses);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  useEffect(() => {
    if (editCourseId) {
      const c = DataService.getCourseById(editCourseId);
      if (c) handleOpenEdit(c);
    } else if (isCreating) {
      handleOpenAdd();
    }
  }, [editCourseId, isCreating]);

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingCourse(null);
    setFormData({
      courseName: '',
      subject: '',
      facultyId: faculties[0]?.facultyId || '',
      facultyName: faculties[0]?.facultyName || '',
      providerId: providers[0]?.providerId || '',
      providerName: providers[0]?.providerName || '',
      level: 'CA Final',
      attempt: 'May 2026 / Nov 2026',
      mode: 'Google Drive',
      views: '1.5 Views',
      validity: '12 Months',
      mrp: 8000,
      partnerPrice: 6500,
      courseType: 'Regular',
      description: 'Comprehensive detailed classroom coverage for CA aspirants.',
      booksIncluded: 'Full set of multi-colored physical textbooks delivered by courier.',
      imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
      providerCourseUrl: '',
      seoTitle: '',
      seoDescription: '',
      featured: false,
      active: true,
      badges: ['Recommended'],
      tags: ['Exam Oriented'],
      bestFor: ['Best for first attempt'],
      availability: 'Available',
      offerActive: false,
      offerPrice: 5999,
    });
    setCustomBadgeInput('');
    setCustomTagInput('');
    setCustomBestForInput('');
    setModalOpen(true);
  };

  const handleOpenEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      ...course,
      badges: course.badges || [],
      tags: course.tags || [],
      bestFor: course.bestFor || [],
      availability: course.availability || 'Available',
      seoTitle: course.seoTitle || '',
      seoDescription: course.seoDescription || '',
      providerCourseUrl: course.providerCourseUrl || '',
    });
    setCustomBadgeInput('');
    setCustomTagInput('');
    setCustomBestForInput('');
    setModalOpen(true);
  };

  const handleDuplicate = (courseId: string) => {
    const duplicated = DataService.duplicateCourse(courseId);
    if (duplicated) {
      refreshCourses();
      showNotification(`Course duplicated as "${duplicated.courseName}".`);
    }
  };

  const handleToggleActive = (course: Course) => {
    const nextActive = !course.active;
    DataService.updateCourse(course.courseId, { active: nextActive });
    refreshCourses();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: nextActive ? 'COURSE_ACTIVATED' : 'COURSE_DEACTIVATED',
      entityType: 'COURSE',
      entityId: course.courseId,
      details: `${course.courseName} status changed to ${nextActive ? 'Active' : 'Inactive'}`
    });
    showNotification(`Course marked as ${nextActive ? 'Active' : 'Inactive'}.`);
  };

  const handleToggleFeatured = (course: Course) => {
    const nextFeatured = !course.featured;
    DataService.updateCourse(course.courseId, { featured: nextFeatured });
    refreshCourses();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: nextFeatured ? 'COURSE_FEATURED' : 'COURSE_UNFEATURED',
      entityType: 'COURSE',
      entityId: course.courseId,
      details: `${course.courseName} featured badge toggled to ${nextFeatured}`
    });
    showNotification(`Course ${nextFeatured ? 'featured on storefront' : 'unfeatured'}.`);
  };

  const handleArchive = (courseId: string) => {
    if (window.confirm('Archive this course? It will be marked inactive and unavailable.')) {
      DataService.archiveCourse(courseId);
      refreshCourses();
      showNotification('Course archived successfully.');
    }
  };

  const handleDelete = (courseId: string) => {
    if (window.confirm('Are you sure you want to remove this course from the catalogue? (Historical orders will be preserved)')) {
      DataService.deleteCourse(courseId);
      refreshCourses();
      showNotification('Course successfully deleted.');
    }
  };

  // Bulk Operations
  const handleSelectAll = () => {
    if (selectedIds.length === paginatedCourses.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedCourses.map(c => c.courseId));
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

    if (action === 'activate') {
      DataService.bulkUpdateCourses(selectedIds, { active: true });
      showNotification(`${selectedIds.length} courses activated.`);
    } else if (action === 'deactivate') {
      DataService.bulkUpdateCourses(selectedIds, { active: false });
      showNotification(`${selectedIds.length} courses deactivated.`);
    } else if (action === 'feature') {
      DataService.bulkUpdateCourses(selectedIds, { featured: true });
      showNotification(`${selectedIds.length} courses marked as featured.`);
    } else if (action === 'unfeature') {
      DataService.bulkUpdateCourses(selectedIds, { featured: false });
      showNotification(`${selectedIds.length} courses unfeatured.`);
    } else if (action === 'archive') {
      DataService.bulkUpdateCourses(selectedIds, { active: false, availability: 'Temporarily Unavailable' });
      showNotification(`${selectedIds.length} courses archived.`);
    }

    setSelectedIds([]);
    setBulkConfirmAction(null);
    refreshCourses();
  };

  // Form Handlers
  const handleFacultyChange = (fId: string) => {
    const f = faculties.find(fac => fac.facultyId === fId);
    setFormData({
      ...formData,
      facultyId: fId,
      facultyName: f ? f.facultyName : formData.facultyName,
    });
  };

  const handleProviderChange = (pId: string) => {
    const p = providers.find(prov => prov.providerId === pId);
    setFormData({
      ...formData,
      providerId: pId,
      providerName: p ? p.providerName : formData.providerName,
    });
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

    const mrp = Number(formData.mrp) || 1000;
    const partnerPrice = Number(formData.partnerPrice) || 800;
    const discountAmount = Math.max(0, mrp - partnerPrice);
    const discountPercentage = Math.round((discountAmount / mrp) * 100);

    const payload = {
      ...formData,
      mrp,
      partnerPrice,
      discountAmount,
      discountPercentage,
    } as any;

    if (editingCourse) {
      DataService.updateCourse(editingCourse.courseId, payload);
      showNotification('Course updated successfully.');
    } else {
      DataService.addCourse(payload);
      showNotification('New course added to catalogue.');
    }

    setModalOpen(false);
    refreshCourses();
  };

  // Distinct subjects from courses
  const distinctSubjects = useMemo(() => {
    const set = new Set<string>();
    courses.forEach(c => { if (c.subject) set.add(c.subject); });
    return Array.from(set).sort();
  }, [courses]);

  // Filtering Logic
  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      if (levelFilter !== 'All' && c.level !== levelFilter) return false;
      if (providerFilter !== 'All' && c.providerId !== providerFilter) return false;
      if (facultyFilter !== 'All' && c.facultyId !== facultyFilter) return false;
      if (subjectFilter !== 'All' && c.subject !== subjectFilter) return false;
      if (availabilityFilter !== 'All' && c.availability !== availabilityFilter) return false;
      if (courseTypeFilter !== 'All' && c.courseType !== courseTypeFilter) return false;
      if (activeFilter === 'Active' && !c.active) return false;
      if (activeFilter === 'Inactive' && c.active) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = c.courseName.toLowerCase().includes(q);
        const matchSub = c.subject?.toLowerCase().includes(q);
        const matchFac = c.facultyName?.toLowerCase().includes(q);
        const matchProv = c.providerName?.toLowerCase().includes(q);
        const matchBadge = c.badges?.some(b => b.toLowerCase().includes(q));
        const matchTag = c.tags?.some(t => t.toLowerCase().includes(q));
        if (!matchName && !matchSub && !matchFac && !matchProv && !matchBadge && !matchTag) return false;
      }
      return true;
    });
  }, [courses, levelFilter, providerFilter, facultyFilter, subjectFilter, availabilityFilter, courseTypeFilter, activeFilter, search]);

  // Sorting Logic
  const sortedCourses = useMemo(() => {
    return [...filteredCourses].sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.courseName.localeCompare(b.courseName);
      } else if (sortBy === 'price') {
        comparison = a.partnerPrice - b.partnerPrice;
      } else if (sortBy === 'discount') {
        comparison = (b.discountPercentage || 0) - (a.discountPercentage || 0);
      } else if (sortBy === 'created') {
        comparison = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      } else {
        // updated
        comparison = new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredCourses, sortBy, sortOrder]);

  // Pagination Logic
  const totalPages = Math.ceil(sortedCourses.length / itemsPerPage) || 1;
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedCourses.slice(start, start + itemsPerPage);
  }, [sortedCourses, currentPage]);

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

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Course Catalog Master</h2>
          <p className="text-xs text-slate-400">
            Create, duplicate, edit, feature, and bulk manage individual CA subject courses and validity tiers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Course</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by course name, subject, faculty, provider..."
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

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
            {/* Level Pills */}
            <div className="flex items-center space-x-1">
              {['All', 'CA Final', 'CA Intermediate', 'CA Foundation'].map(lvl => (
                <button
                  key={lvl}
                  onClick={() => { setLevelFilter(lvl); setCurrentPage(1); }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors whitespace-nowrap ${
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
        </div>

        {/* Secondary Detailed Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800/80 text-xs">
          {/* Provider Filter */}
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Provider Academy</label>
            <select
              value={providerFilter}
              onChange={e => { setProviderFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All Providers</option>
              {providers.map(p => (
                <option key={p.providerId} value={p.providerId}>{p.providerName}</option>
              ))}
            </select>
          </div>

          {/* Faculty Filter */}
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Faculty Mentor</label>
            <select
              value={facultyFilter}
              onChange={e => { setFacultyFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All Faculties</option>
              {faculties.map(f => (
                <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
              ))}
            </select>
          </div>

          {/* Subject Filter */}
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Subject</label>
            <select
              value={subjectFilter}
              onChange={e => { setSubjectFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All Subjects</option>
              {distinctSubjects.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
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
              <option value="Discontinued">Discontinued</option>
            </select>
          </div>

          {/* Course Type Filter */}
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Course Type</label>
            <select
              value={courseTypeFilter}
              onChange={e => { setCourseTypeFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All Types</option>
              <option value="Regular">Regular</option>
              <option value="Fastrack">Fastrack</option>
              <option value="Exam Booster">Exam Booster</option>
              <option value="Revision">Revision</option>
              <option value="Question Bank">Question Bank</option>
            </select>
          </div>

          {/* Active / Inactive */}
          <div>
            <label className="text-[10px] text-slate-400 block mb-1">Active State</label>
            <select
              value={activeFilter}
              onChange={e => { setActiveFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-lg p-1.5 text-xs focus:border-indigo-500"
            >
              <option value="All">All State</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Operations Bar (Appears when items are selected) */}
      {selectedIds.length > 0 && (
        <div className="bg-indigo-950/80 border border-indigo-700/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2 text-indigo-200 font-medium">
            <CheckSquare className="w-4 h-4 text-indigo-400" />
            <span><strong>{selectedIds.length}</strong> courses selected for batch operations</span>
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
              Are you sure you want to <strong>{bulkConfirmAction.toUpperCase()}</strong> {selectedIds.length} selected courses? This will immediately take effect across the catalog.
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

      {/* Courses Master Table */}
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
                    {selectedIds.length > 0 && selectedIds.length === paginatedCourses.length ? (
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
                    <span>Course Name & Subject</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </button>
                </th>
                <th className="p-3.5">Faculty & Provider</th>
                <th className="p-3.5">Level & Mode</th>
                <th className="p-3.5">Badges & Tags</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">
                  <button 
                    onClick={() => toggleSort('price')}
                    className="flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    <span>MRP / Partner Price</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </button>
                </th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {paginatedCourses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-500">
                    No courses match your filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedCourses.map(c => {
                  const isSelected = selectedIds.includes(c.courseId);
                  return (
                    <tr 
                      key={c.courseId} 
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-indigo-950/20' : ''
                      } ${!c.active ? 'opacity-60' : ''}`}
                    >
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => handleToggleSelect(c.courseId)}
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
                            src={c.imageUrl} 
                            alt="" 
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-700 bg-slate-800" 
                          />
                          <div className="truncate">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white truncate">{c.courseName}</span>
                              {c.featured && (
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block truncate">
                              {c.subject} • {c.courseType || 'Regular'} • {c.attempt}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="font-medium text-slate-200 block">{c.facultyName}</span>
                        <span className="text-[10px] text-slate-400">{c.providerName || 'Partner'}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="bg-slate-800 text-slate-200 font-medium px-2 py-0.5 rounded text-[10px] border border-slate-700 inline-block mb-1">
                          {c.level}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{c.mode} • {c.validity}</span>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <div className="flex flex-wrap gap-1">
                          {c.badges && c.badges.length > 0 ? (
                            c.badges.slice(0, 2).map(b => (
                              <ProductBadge key={b} badge={b} size="sm" />
                            ))
                          ) : (
                            <span className="text-slate-500 text-[10px] italic">No badges</span>
                          )}
                          {c.tags && c.tags.slice(0, 1).map(t => (
                            <span key={t} className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="space-y-1">
                          <AvailabilityBadge availability={c.availability || 'Available'} />
                          <span className={`text-[10px] font-bold block ${c.active ? 'text-emerald-400' : 'text-slate-500'}`}>
                            {c.active ? '● Active' : '○ Inactive'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="text-slate-500 line-through text-[11px] block">₹{c.mrp.toLocaleString('en-IN')}</span>
                        <span className="font-bold text-white text-xs">₹{c.partnerPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] text-emerald-400 font-semibold block">{c.discountPercentage}% OFF</span>
                      </td>
                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleFeatured(c)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            c.featured 
                              ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' 
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                          }`}
                          title={c.featured ? 'Unfeature from Home' : 'Feature on Home'}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(c)}
                          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                            c.active 
                              ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20' 
                              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
                          }`}
                          title={c.active ? 'Deactivate Course' : 'Activate Course'}
                        >
                          {c.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleDuplicate(c.courseId)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                          title="Duplicate Course"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg cursor-pointer transition-colors"
                          title="Edit Course"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleArchive(c.courseId)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                          title="Archive Course"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(c.courseId)}
                          className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                          title="Delete Course"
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

        {/* Pagination Bar */}
        <div className="p-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing <strong>{sortedCourses.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, sortedCourses.length)}</strong> of <strong>{sortedCourses.length}</strong> courses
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

      {/* Add / Edit Course Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-800 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingCourse ? 'Edit Course Catalog Record' : 'Create New Course Record'}
                </h3>
                <p className="text-xs text-slate-400">
                  Configure delivery mode, faculty mentor, partner pricing, availability state, and search SEO.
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
              {/* Course Title */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Course Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.courseName}
                  onChange={e => setFormData({ ...formData, courseName: e.target.value })}
                  placeholder="e.g. CA Final Financial Reporting (FR) Fastrack Exam Batch"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              {/* Subject & Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Subject *</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Financial Reporting"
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

              {/* Faculty & Provider */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Faculty Mentor *</label>
                  <select
                    value={formData.facultyId}
                    onChange={e => handleFacultyChange(e.target.value)}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                  >
                    {faculties.map(f => (
                      <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Authorized Provider Academy *</label>
                  <select
                    value={formData.providerId}
                    onChange={e => handleProviderChange(e.target.value)}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-hidden"
                  >
                    {providers.map(p => (
                      <option key={p.providerId} value={p.providerId}>{p.providerName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Delivery Specs & Availability */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Course Type</label>
                  <select
                    value={formData.courseType || 'Regular'}
                    onChange={e => setFormData({ ...formData, courseType: e.target.value as CourseType })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  >
                    <option value="Regular">Regular Batch</option>
                    <option value="Fastrack">Fastrack Batch</option>
                    <option value="Exam Booster">Exam Booster</option>
                    <option value="Revision">Revision Batch</option>
                    <option value="Question Bank">Question Bank</option>
                  </select>
                </div>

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
                    <option value="Face to Face">Face to Face</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Views Allowed</label>
                  <input
                    type="text"
                    value={formData.views}
                    onChange={e => setFormData({ ...formData, views: e.target.value })}
                    placeholder="e.g. 1.5 Views"
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Validity Period</label>
                  <input
                    type="text"
                    value={formData.validity}
                    onChange={e => setFormData({ ...formData, validity: e.target.value })}
                    placeholder="e.g. 12 Months"
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Target Attempt</label>
                  <input
                    type="text"
                    value={formData.attempt}
                    onChange={e => setFormData({ ...formData, attempt: e.target.value })}
                    placeholder="e.g. May 2026 / Nov 2026"
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Availability State</label>
                  <select
                    value={formData.availability || 'Available'}
                    onChange={e => setFormData({ ...formData, availability: e.target.value as ProductAvailability })}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                  >
                    <option value="Available">Available (In Stock)</option>
                    <option value="Coming Soon">Coming Soon (Pre-Order)</option>
                    <option value="Temporarily Unavailable">Temporarily Unavailable</option>
                    <option value="Out of Stock">Out of Stock</option>
                    <option value="Discontinued">Discontinued (Archived)</option>
                  </select>
                </div>
              </div>

              {/* Pricing Section */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Standard MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full bg-slate-900 text-white p-2.5 rounded-xl border border-slate-700 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-indigo-300 block">Partner Discount Price (₹) *</label>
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
                    Marketplace Badges (High Visibility Callouts)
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

              {/* Tags Section */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-300 flex items-center">
                    <Tag className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    Course Filter Tags
                  </label>
                  <span className="text-[10px] text-slate-500">Used for search & filters</span>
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
                            ? 'bg-indigo-600 text-white border-indigo-500 font-semibold'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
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
                    className="flex-1 bg-slate-950 text-white px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomTag}
                    className="px-3 py-1.5 bg-slate-800 text-slate-200 rounded-lg font-medium cursor-pointer text-xs hover:bg-slate-700"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              {/* Best For Section */}
              <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-emerald-200 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                    "Best For" Recommendations
                  </label>
                  <span className="text-[10px] text-slate-400">Student decision guidance</span>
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
                            ? 'bg-emerald-600 text-white border-emerald-500 font-semibold'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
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
                    placeholder="Type recommendation (e.g. Best for working professionals)..."
                    className="flex-1 bg-slate-950 text-white px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomBestFor}
                    className="px-3 py-1.5 bg-slate-800 text-slate-200 rounded-lg font-medium cursor-pointer text-xs hover:bg-slate-700"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Description & Books */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Course Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed curriculum overview, batch features, and coverage..."
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Books & Study Material Details</label>
                <input
                  type="text"
                  value={formData.booksIncluded}
                  onChange={e => setFormData({ ...formData, booksIncluded: e.target.value })}
                  placeholder="e.g. Hardcopy Question Compendium + Theory Modules (Set of 4 Books)"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Course Banner / Thumbnail Image URL</label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Provider Official URL (External Link)</label>
                  <input
                    type="text"
                    value={formData.providerCourseUrl}
                    onChange={e => setFormData({ ...formData, providerCourseUrl: e.target.value })}
                    placeholder="https://vsmartacademy.com/course/..."
                    className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* SEO Title & Description */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-1.5 text-slate-300 font-bold">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span>Search Engine Optimization (SEO Metadata)</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block">SEO Meta Title</label>
                  <input
                    type="text"
                    value={formData.seoTitle || ''}
                    onChange={e => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="e.g. Buy CA Final FR Regular Batch Online | Best Price CA Course Hub"
                    className="w-full bg-slate-900 text-white p-2 rounded-lg border border-slate-700 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block">SEO Meta Description</label>
                  <input
                    type="text"
                    value={formData.seoDescription || ''}
                    onChange={e => setFormData({ ...formData, seoDescription: e.target.value })}
                    placeholder="e.g. Enroll in CA Final Financial Reporting with latest ICAI amendments and hardcopy books."
                    className="w-full bg-slate-900 text-white p-2 rounded-lg border border-slate-700 text-xs"
                  />
                </div>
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
                  <span className="font-semibold text-slate-300">Catalog Active (Published)</span>
                </label>
              </div>

              {/* Modal Action Buttons */}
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
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
