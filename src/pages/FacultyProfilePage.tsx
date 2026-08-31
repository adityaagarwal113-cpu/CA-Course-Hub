import React, { useState, useEffect } from 'react';
import { PageView, Faculty, Course, Combo, CALevel } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { 
  User, 
  Award, 
  BookOpen, 
  Building2, 
  Layers, 
  Share2, 
  CheckCircle2, 
  ArrowLeft,
  GraduationCap
} from 'lucide-react';

interface FacultyProfilePageProps {
  facultyId: string;
  onNavigate: (page: PageView, params?: any) => void;
}

export const FacultyProfilePage: React.FC<FacultyProfilePageProps> = ({ facultyId, onNavigate }) => {
  const [faculty, setFaculty] = useState<Faculty | undefined>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'courses' | 'combos'>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const profile = DataService.getFacultyProfile(facultyId);
    setFaculty(profile.faculty);
    setCourses(profile.courses);
    setCombos(profile.combos);
  }, [facultyId]);

  if (!faculty) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Faculty Not Found</h2>
        <p className="text-slate-500 mt-2">The requested faculty profile does not exist or has been removed.</p>
        <button
          onClick={() => onNavigate('faculty')}
          className="mt-6 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium"
        >
          View All Faculties
        </button>
      </div>
    );
  }

  const filteredCourses = courses.filter(c => selectedLevel === 'All' || c.level === selectedLevel);
  const filteredCombos = combos.filter(cmb => selectedLevel === 'All' || cmb.level === selectedLevel);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => onNavigate('faculty')}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All Faculties
          </button>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-4 border-slate-800 bg-slate-800 shrink-0 shadow-lg">
              <img
                src={faculty.imageUrl}
                alt={faculty.facultyName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-bold uppercase tracking-wider">
                  Verified Faculty Mentor
                </span>
                {faculty.experience && (
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> {faculty.experience} Experience
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {faculty.facultyName}
              </h1>

              <p className="text-slate-300 text-sm mt-1 flex items-center justify-center md:justify-start gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{faculty.designation || 'Senior CA Faculty Mentor'}</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">{faculty.providerName || 'Partner Academy'}</span>
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                {faculty.subjects.map(sub => (
                  <span key={sub} className="px-2.5 py-1 bg-slate-800 text-slate-200 text-xs font-medium rounded-md border border-slate-700">
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleShare}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Link Copied!' : 'Share Profile'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Biography & Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-3">About the Faculty</h3>
              <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-line">
                {faculty.description}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Authorized Academy</span>
                  <span className="font-semibold text-slate-900">{faculty.providerName}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Target CA Tiers</span>
                  <span className="font-semibold text-slate-900">{faculty.levels.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Available Batches</span>
                  <span className="font-semibold text-indigo-600">{courses.length + combos.length} Batches</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Course & Combo Listings */}
          <div className="lg:col-span-3 space-y-6">
            {/* Filter Tabs & Level Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Batches ({courses.length + combos.length})
                </button>
                <button
                  onClick={() => setActiveTab('courses')}
                  className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'courses' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Individual Courses ({courses.length})
                </button>
                <button
                  onClick={() => setActiveTab('combos')}
                  className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === 'combos' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Combos ({combos.length})
                </button>
              </div>

              {/* Level Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Filter Level:</span>
                <select
                  value={selectedLevel}
                  onChange={e => setSelectedLevel(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All CA Levels</option>
                  <option value="CA Final">CA Final</option>
                  <option value="CA Intermediate">CA Intermediate</option>
                  <option value="CA Foundation">CA Foundation</option>
                </select>
              </div>
            </div>

            {/* Courses Section */}
            {(activeTab === 'all' || activeTab === 'courses') && filteredCourses.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  Individual Courses by {faculty.facultyName} ({filteredCourses.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredCourses.map(course => (
                    <CourseCard key={course.courseId} course={course} onNavigate={onNavigate} />
                  ))}
                </div>
              </div>
            )}

            {/* Combos Section */}
            {(activeTab === 'all' || activeTab === 'combos') && filteredCombos.length > 0 && (
              <div className="pt-4">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-600" />
                  Combos featuring {faculty.facultyName} ({filteredCombos.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredCombos.map(combo => (
                    <ComboCard key={combo.comboId} combo={combo} onNavigate={onNavigate} />
                  ))}
                </div>
              </div>
            )}

            {filteredCourses.length === 0 && filteredCombos.length === 0 && (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                <p className="text-slate-500 text-sm">No batches match the selected level filter.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
