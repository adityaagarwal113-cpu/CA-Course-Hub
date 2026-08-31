import React, { useState } from 'react';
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
  Check
} from 'lucide-react';
import { PageView, Course, CALevel, CourseMode, CourseType, ProductAvailability } from '../../types';
import { DataService } from '../../services/dataService';
import { ProductBadge, BadgeTag, AvailabilityBadge } from '../../components/ui/Badge';

interface ManageCoursesPageProps {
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

export const ManageCoursesPage: React.FC<ManageCoursesPageProps> = ({ onNavigate }) => {
  const [courses, setCourses] = useState<Course[]>(DataService.getCourses());
  const faculties = DataService.getFaculties();
  const providers = DataService.getProviders();

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Form State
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
    featured: true,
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
    });
    setCustomBadgeInput('');
    setCustomTagInput('');
    setCustomBestForInput('');
    setModalOpen(true);
  };

  const handleDelete = (courseId: string) => {
    if (window.confirm('Are you sure you want to remove this course from the catalogue?')) {
      DataService.deleteCourse(courseId);
      refreshCourses();
      showNotification('Course successfully deleted.');
    }
  };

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

  const filteredCourses = courses.filter(c => {
    if (levelFilter !== 'All' && c.level !== levelFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = c.courseName.toLowerCase().includes(q);
      const matchSub = c.subject.toLowerCase().includes(q);
      const matchFac = c.facultyName.toLowerCase().includes(q);
      const matchBadge = c.badges?.some(b => b.toLowerCase().includes(q));
      const matchTag = c.tags?.some(t => t.toLowerCase().includes(q));
      if (!matchName && !matchSub && !matchFac && !matchBadge && !matchTag) return false;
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
            Manage CA Courses
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-sans">
            Catalogue database management • Add badges, tags, 'Best for' recommendations, and batch availability.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Course</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search course, subject, faculty, badge, or tag..."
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

      {/* Courses Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-50 text-zinc-700 font-semibold border-b border-zinc-200">
              <tr>
                <th className="p-3.5 font-serif">Course Name & Subject</th>
                <th className="p-3.5">Faculty</th>
                <th className="p-3.5">Level</th>
                <th className="p-3.5">Badges & Tags</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Standard MRP</th>
                <th className="p-3.5">Partner Price</th>
                <th className="p-3.5">Discount</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-400 font-sans">
                    No courses match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCourses.map(c => (
                  <tr key={c.courseId} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="p-3.5 font-medium text-zinc-900 max-w-xs">
                      <div className="flex items-center space-x-2.5">
                        <img src={c.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 border border-zinc-200 bg-zinc-100" />
                        <div className="truncate">
                          <span className="block font-serif font-bold text-zinc-900 truncate">{c.courseName}</span>
                          <span className="text-[10px] text-zinc-500 font-sans">{c.subject} • {c.mode}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-zinc-800">{c.facultyName}</td>
                    <td className="p-3.5">
                      <span className="bg-zinc-100 text-zinc-800 font-medium px-2 py-0.5 rounded text-[10px] border border-zinc-200">
                        {c.level}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {c.badges && c.badges.length > 0 ? (
                          c.badges.map(b => (
                            <ProductBadge key={b} badge={b} size="sm" />
                          ))
                        ) : (
                          <span className="text-zinc-400 text-[10px] italic">No badges</span>
                        )}
                        {c.tags && c.tags.slice(0, 2).map(t => (
                          <span key={t} className="text-[9px] bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded font-medium">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <AvailabilityBadge availability={c.availability || 'Available'} />
                    </td>
                    <td className="p-3.5 text-zinc-400 line-through font-sans">₹{c.mrp.toLocaleString('en-IN')}</td>
                    <td className="p-3.5 font-bold text-zinc-900 font-sans">₹{c.partnerPrice.toLocaleString('en-IN')}</td>
                    <td className="p-3.5">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                        {c.discountPercentage}% OFF
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg cursor-pointer"
                        title="Edit Course"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.courseId)}
                        className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete Course"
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

      {/* Add / Edit Course Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-zinc-900">
                  {editingCourse ? 'Edit CA Course Details' : 'Create New CA Course'}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Configure badges, tags, pricing, and student recommendations.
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
              {/* Basic Details */}
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Course Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.courseName}
                  onChange={e => setFormData({ ...formData, courseName: e.target.value })}
                  placeholder="e.g. CA Final Financial Reporting (FR) Fastrack"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Subject *</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Financial Reporting"
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">CA Level *</label>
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Faculty Mentor *</label>
                  <select
                    value={formData.facultyId}
                    onChange={e => handleFacultyChange(e.target.value)}
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  >
                    {faculties.map(f => (
                      <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Authorized Partner Provider</label>
                  <select
                    value={formData.providerId}
                    onChange={e => handleProviderChange(e.target.value)}
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  >
                    {providers.map(p => (
                      <option key={p.providerId} value={p.providerId}>{p.providerName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Badges Section */}
              <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-900 flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                    Marketplace Badges (High Visibility Callouts)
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
                {/* Custom Badge Input */}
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

              {/* Course Tags */}
              <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-zinc-900 flex items-center">
                    <Tag className="w-3.5 h-3.5 mr-1.5 text-zinc-600" />
                    Course Filter Tags
                  </label>
                  <span className="text-[10px] text-zinc-500">Used for search & catalogue filters</span>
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
                    "Best For" Recommendations (Student Fit Guidance)
                  </label>
                  <span className="text-[10px] text-zinc-500">Helps students choose the right batch</span>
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
                    placeholder="Type recommendation (e.g. Best for working students)..."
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

              {/* Delivery Specs & Availability */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Delivery Mode</label>
                  <select
                    value={formData.mode}
                    onChange={e => setFormData({ ...formData, mode: e.target.value as CourseMode })}
                    className="w-full bg-zinc-50 text-zinc-900 p-2 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                  >
                    <option value="Google Drive">Google Drive</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Pen Drive">Pen Drive</option>
                    <option value="Live Stream">Live Stream</option>
                  </select>
                </div>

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
                  <label className="font-semibold text-zinc-700 block">Target Attempt</label>
                  <input
                    type="text"
                    value={formData.attempt}
                    onChange={e => setFormData({ ...formData, attempt: e.target.value })}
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

              {/* Pricing Section */}
              <div className="grid grid-cols-2 gap-4 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 block">Standard MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.mrp}
                    onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full bg-white text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-bold font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-900 block">Partner Discount Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.partnerPrice}
                    onChange={e => setFormData({ ...formData, partnerPrice: Number(e.target.value) })}
                    className="w-full bg-white text-zinc-900 p-2.5 rounded-xl border border-zinc-300 font-bold font-sans"
                  />
                </div>
              </div>

              {/* Limited Time Flash Offer */}
              <div className="bg-rose-50/50 p-3.5 rounded-xl border border-rose-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.offerActive || false}
                      onChange={e => setFormData({ ...formData, offerActive: e.target.checked })}
                      className="rounded text-rose-600"
                    />
                    <span className="font-bold text-rose-900 flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-rose-600" />
                      Enable Limited-Time Flash Offer Price
                    </span>
                  </label>
                  {formData.offerActive && (
                    <span className="text-[10px] text-rose-700 font-bold bg-rose-100 px-2 py-0.5 rounded">
                      Active Countdown
                    </span>
                  )}
                </div>

                {formData.offerActive && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-[10px] font-semibold text-zinc-700 block">Flash Offer Price (₹)</label>
                      <input
                        type="number"
                        value={formData.offerPrice || ''}
                        onChange={e => setFormData({ ...formData, offerPrice: Number(e.target.value) })}
                        placeholder="e.g. 5499"
                        className="w-full bg-white text-zinc-900 p-2 rounded-lg border border-zinc-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-zinc-700 block">Offer Ends On</label>
                      <input
                        type="date"
                        value={formData.offerEnd ? formData.offerEnd.split('T')[0] : '2026-03-31'}
                        onChange={e => setFormData({ ...formData, offerEnd: new Date(e.target.value).toISOString() })}
                        className="w-full bg-white text-zinc-900 p-2 rounded-lg border border-zinc-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Description & Study Material */}
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Course Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Books & Study Material Description</label>
                <input
                  type="text"
                  value={formData.booksIncluded}
                  onChange={e => setFormData({ ...formData, booksIncluded: e.target.value })}
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 block">Image URL</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="flex items-center space-x-4 pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={e => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded text-zinc-900"
                  />
                  <span className="font-semibold text-zinc-700">Mark as Featured / Top Pick</span>
                </label>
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

