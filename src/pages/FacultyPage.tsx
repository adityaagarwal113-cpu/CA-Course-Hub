import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  GraduationCap, 
  Award, 
  BookOpen, 
  ArrowRight, 
  CheckCircle2, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { PageView, CALevel, Faculty } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';

interface FacultyPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  highlightFacultyId?: string;
}

export const FacultyPage: React.FC<FacultyPageProps> = ({
  onNavigate,
  highlightFacultyId,
}) => {
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(highlightFacultyId || null);
  const [levelFilter, setLevelFilter] = useState<CALevel | 'All'>('All');
  const [search, setSearch] = useState('');

  const faculties = DataService.getFaculties();
  const allCourses = DataService.getCourses();

  const filteredFaculties = faculties.filter(f => {
    if (!f.active) return false;
    if (levelFilter !== 'All' && !f.levels.includes(levelFilter as CALevel)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = f.facultyName.toLowerCase().includes(q);
      const matchSub = f.subjects.some(s => s.toLowerCase().includes(q));
      if (!matchName && !matchSub) return false;
    }
    return true;
  });

  const activeFaculty = selectedFacultyId 
    ? faculties.find(f => f.facultyId === selectedFacultyId) || faculties[0]
    : null;

  const facultyCourses = activeFaculty
    ? allCourses.filter(c => c.facultyId === activeFaculty.facultyId && c.active)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Users className="w-4 h-4" />
              <span>India&rsquo;s Foremost CA Faculty Network</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              CA Faculty Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Browse top mentors across CA Foundation, Intermediate, and Final with verified partner lectures.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search faculty by name or subject..."
              className="w-full bg-slate-50 text-slate-900 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:bg-white focus:outline-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>
        </div>

        {/* Level Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 mr-1">Filter by Level:</span>
          {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: Faculty Grid or Expanded Faculty Modal/View */}
      {activeFaculty ? (
        <div className="space-y-8 animate-fade-in">
          {/* Active Faculty Hero Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 relative shadow-xl border border-indigo-900/40">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center space-x-5">
                <img
                  src={activeFaculty.imageUrl}
                  alt={activeFaculty.facultyName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-indigo-400/50 shadow-lg"
                />
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="bg-indigo-500/30 text-indigo-300 text-[11px] font-bold px-2 py-0.5 rounded border border-indigo-400/30">
                      {activeFaculty.providerName || 'Partner Academy'}
                    </span>
                    <span className="text-xs text-slate-400">{activeFaculty.experience}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                    {activeFaculty.facultyName}
                  </h2>
                  <p className="text-xs sm:text-sm text-indigo-200 font-medium">
                    {activeFaculty.designation}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedFacultyId(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer self-start md:self-center"
              >
                ← Back to All Faculties
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 mt-6 leading-relaxed max-w-3xl border-t border-slate-800 pt-4">
              {activeFaculty.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-3">
              <span className="text-xs font-bold text-slate-400 mr-2">Specializations:</span>
              {activeFaculty.subjects.map((s) => (
                <span key={`${activeFaculty.facultyId}-spec-${s}`} className="bg-white/10 text-slate-200 text-xs px-2.5 py-0.5 rounded-md">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Batches by this faculty */}
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-900 flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-indigo-600" />
              Available Batches by {activeFaculty.facultyName} ({facultyCourses.length})
            </h3>

            {facultyCourses.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-500 border border-slate-200">
                No active standalone courses listed for this faculty right now. Look for them in our Combo packages!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {facultyCourses.map(course => (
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
      ) : (
        /* Faculty Grid Cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFaculties.map(faculty => (
            <div
              key={faculty.facultyId}
              onClick={() => setSelectedFacultyId(faculty.facultyId)}
              className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all p-5 flex flex-col justify-between cursor-pointer group"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3.5">
                  <img
                    src={faculty.imageUrl}
                    alt={faculty.facultyName}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-100 group-hover:ring-indigo-400 transition-all"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors">
                      {faculty.facultyName}
                    </h3>
                    <p className="text-xs text-indigo-700 font-semibold">{faculty.designation}</p>
                    <p className="text-[11px] text-slate-400">{faculty.experience}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {faculty.subjects.map((sub) => (
                    <span
                      key={`${faculty.facultyId}-sub-${sub}`}
                      className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-md"
                    >
                      {sub}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {faculty.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-600">
                <span>View Batches & Profile</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
