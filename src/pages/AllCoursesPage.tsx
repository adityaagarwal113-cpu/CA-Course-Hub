import React, { useState, useMemo } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  BookOpen, 
  Layers, 
  ChevronDown,
  Sparkles,
  GraduationCap
} from 'lucide-react';
import { PageView, CALevel, CourseMode, CourseType, Course } from '../types';
import { CourseCard } from '../components/CourseCard';
import { DataService } from '../services/dataService';

interface AllCoursesPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  initialLevel?: CALevel;
  initialSearch?: string;
  initialSortBy?: string;
}

export const AllCoursesPage: React.FC<AllCoursesPageProps> = ({
  onNavigate,
  initialLevel,
  initialSearch = '',
  initialSortBy = 'popular',
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>(initialLevel || 'All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedFaculty, setSelectedFaculty] = useState<string>('All');
  const [selectedMode, setSelectedMode] = useState<string>('All');
  const [selectedAttempt, setSelectedAttempt] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>(initialSortBy);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const courses = DataService.getCourses();
  const faculties = DataService.getFaculties();

  // Extract distinct subjects and attempts for filter options
  const subjects = useMemo(() => {
    const list = Array.from(new Set(courses.map(c => c.subject)));
    return ['All', ...list];
  }, [courses]);

  const attempts = useMemo(() => {
    const list = Array.from(new Set(courses.map(c => c.attempt)));
    return ['All', ...list];
  }, [courses]);

  const modes: (CourseMode | 'All')[] = ['All', 'Google Drive', 'Mobile App', 'Pen Drive', 'Live Stream'];

  // Filtered and Sorted Courses
  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      if (!c.active) return false;

      // Level
      if (selectedLevel !== 'All' && c.level !== selectedLevel) return false;

      // Subject
      if (selectedSubject !== 'All' && c.subject !== selectedSubject) return false;

      // Faculty
      if (selectedFaculty !== 'All' && c.facultyId !== selectedFaculty) return false;

      // Mode
      if (selectedMode !== 'All' && c.mode !== selectedMode) return false;

      // Attempt
      if (selectedAttempt !== 'All' && c.attempt !== selectedAttempt) return false;

      // Search Query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = c.courseName.toLowerCase().includes(q);
        const matchSub = c.subject.toLowerCase().includes(q);
        const matchFac = c.facultyName.toLowerCase().includes(q);
        if (!matchName && !matchSub && !matchFac) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
      if (sortBy === 'price-asc') return a.partnerPrice - b.partnerPrice;
      if (sortBy === 'price-desc') return b.partnerPrice - a.partnerPrice;
      if (sortBy === 'savings') return b.discountAmount - a.discountAmount;
      // Default: popular / featured first
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [courses, selectedLevel, selectedSubject, selectedFaculty, selectedMode, selectedAttempt, search, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedLevel('All');
    setSelectedSubject('All');
    setSelectedFaculty('All');
    setSelectedMode('All');
    setSelectedAttempt('All');
    setSortBy('popular');
  };

  const hasActiveFilters = 
    search !== '' ||
    selectedLevel !== 'All' ||
    selectedSubject !== 'All' ||
    selectedFaculty !== 'All' ||
    selectedMode !== 'All' ||
    selectedAttempt !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Search Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">
              <GraduationCap className="w-4 h-4" />
              <span>Comprehensive Marketplace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              All CA Courses & Batches
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Showing {filteredCourses.length} verified partner courses with direct authorized delivery.
            </p>
          </div>

          {/* Search bar inside header */}
          <div className="w-full md:w-80 relative">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search course or faculty..."
              className="w-full bg-slate-50 text-slate-900 pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:bg-white focus:outline-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Level Quick Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 mr-1">CA Level:</span>
          {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedLevel === lvl
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Filter & Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters for Desktop */}
        <div className="hidden lg:block space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 sticky top-24 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 font-bold text-sm text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                <span>Filters</span>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-rose-600 hover:underline flex items-center cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Reset
                </button>
              )}
            </div>

            {/* Subject filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Subject</label>
              <select
                value={selectedSubject}
                onChange={e => setSelectedSubject(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl border border-slate-200 p-2.5 focus:outline-indigo-500"
              >
                {subjects.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            {/* Faculty filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Faculty</label>
              <select
                value={selectedFaculty}
                onChange={e => setSelectedFaculty(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl border border-slate-200 p-2.5 focus:outline-indigo-500"
              >
                <option value="All">All Faculties</option>
                {faculties.map(f => (
                  <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
                ))}
              </select>
            </div>

            {/* Mode filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Delivery Mode</label>
              <select
                value={selectedMode}
                onChange={e => setSelectedMode(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl border border-slate-200 p-2.5 focus:outline-indigo-500"
              >
                {modes.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Attempt filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Target Attempt</label>
              <select
                value={selectedAttempt}
                onChange={e => setSelectedAttempt(e.target.value)}
                className="w-full bg-slate-50 text-slate-800 text-xs rounded-xl border border-slate-200 p-2.5 focus:outline-indigo-500"
              >
                {attempts.map(att => (
                  <option key={att} value={att}>{att}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Courses Listing Column */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting & Filter status bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-slate-200 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-600">
                Found <strong>{filteredCourses.length}</strong> matching courses
              </span>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="text-indigo-600 font-bold hover:underline ml-2"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-slate-500 font-medium">Sort By:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-slate-50 text-slate-800 font-bold border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-indigo-500 cursor-pointer"
              >
                <option value="popular">Popular & Featured</option>
                <option value="discount">Highest Discount %</option>
                <option value="savings">Maximum Savings (₹)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Grid of Course Cards */}
          {filteredCourses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No courses match your filter criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try selecting a different subject, faculty mentor, or clearing your search filters to browse our full CA library.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-sm hover:bg-indigo-700 cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map(course => (
                <CourseCard
                  key={course.courseId}
                  course={course}
                  onViewDetails={id => onNavigate('course-details', { courseId: id })}
                  onBuyNow={c => onNavigate('checkout', { singleItem: c, itemType: 'course' })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
