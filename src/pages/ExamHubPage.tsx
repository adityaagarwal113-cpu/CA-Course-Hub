import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Layers, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  Filter, 
  Clock, 
  ShieldCheck, 
  FileText, 
  HelpCircle,
  TrendingUp,
  Tag,
  Star,
  Users
} from 'lucide-react';
import { CALevel, Course, Combo, Faculty, PageView, SubjectConfig } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { Button } from '../components/ui/Button';

interface ExamHubPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  initialLevel?: CALevel;
  initialAttempt?: string;
}

export const ExamHubPage: React.FC<ExamHubPageProps> = ({
  onNavigate,
  initialLevel = 'CA Final',
  initialAttempt = 'May 2027'
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CALevel>(initialLevel);
  const [selectedAttempt, setSelectedAttempt] = useState<string>(initialAttempt);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [subjects, setSubjects] = useState<SubjectConfig[]>([]);

  const loadData = () => {
    const allCourses = DataService.getCourses().filter(c => c.level === selectedLevel && c.active !== false);
    const allCombos = DataService.getCombos().filter(cb => cb.level === selectedLevel && cb.active !== false);
    const allFaculties = DataService.getFaculties().filter(f => 
      allCourses.some(c => c.facultyId === f.facultyId) ||
      f.subjects?.some(s => allCourses.some(c => c.subject.toLowerCase().includes(s.toLowerCase())))
    );
    const allSubjects = DataService.getSubjects().filter(s => s.level === selectedLevel);

    setCourses(allCourses);
    setCombos(allCombos);
    setFaculties(allFaculties);
    setSubjects(allSubjects);
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, [selectedLevel]);

  // Filter courses based on subject & attempt
  const filteredCourses = courses.filter(c => {
    if (selectedSubject !== 'All' && c.subject !== selectedSubject) return false;
    if (selectedAttempt && selectedAttempt !== 'All' && c.attempt !== selectedAttempt && !c.attempt.includes('Both')) {
      // Allow flexible attempt matches
      return true;
    }
    return true;
  });

  const attemptsList = ['All', 'May 2027', 'Nov 2026', 'May 2026', 'Nov 2025'];

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      {/* Hero Header for Exam Hub */}
      <div className="bg-zinc-950 text-white pt-10 pb-12 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Level Switcher Tabs */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
            {(['CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => {
                  setSelectedLevel(lvl);
                  setSelectedSubject('All');
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedLevel === lvl
                    ? 'bg-amber-400 text-zinc-950 shadow-md'
                    : 'bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 border border-zinc-800'
                }`}
              >
                {lvl} Hub
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 space-y-3">
              <div className="inline-flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-xs text-amber-400 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ICAI New Scheme 2026–2027 Fully Compliant</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {selectedLevel} Exam Attempt Hub
              </h1>
              <p className="text-zinc-300 text-sm max-w-2xl leading-relaxed font-sans">
                Explore comprehensive lectures, regular batches, fast-track crash courses, and multi-subject combo bundles curated for your upcoming {selectedLevel} exams.
              </p>
            </div>

            {/* Attempt Selector Box */}
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
                Target Attempt Selector:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {attemptsList.map(att => (
                  <button
                    key={att}
                    onClick={() => setSelectedAttempt(att)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                      selectedAttempt === att
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-700/50'
                    }`}
                  >
                    <span>{att}</span>
                    {selectedAttempt === att && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* Subject Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-zinc-900 flex items-center">
              <BookOpen className="w-4 h-4 mr-2 text-zinc-700" />
              Filter by {selectedLevel} Subject
            </h2>
            {selectedSubject !== 'All' && (
              <button
                onClick={() => setSelectedSubject('All')}
                className="text-xs text-amber-700 font-bold hover:underline cursor-pointer"
              >
                Clear Filter (Showing All)
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedSubject('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                selectedSubject === 'All'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              All Subjects ({courses.length})
            </button>
            {subjects.map(sub => {
              const count = courses.filter(c => c.subject === sub.name).length;
              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub.name)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center space-x-1.5 ${
                    selectedSubject === sub.name
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  <span>{sub.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedSubject === sub.name ? 'bg-zinc-700 text-amber-300' : 'bg-zinc-200 text-zinc-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section: Top Recommended Combos for this Level */}
        {combos.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-zinc-900 flex items-center">
                  <Layers className="w-6 h-6 mr-2 text-amber-600" />
                  {selectedLevel} All-in-One Mega Combos
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Save up to 40% compared to purchasing individual subject batches
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('combos')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                View All Combos
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {combos.slice(0, 2).map(cb => (
                <ComboCard
                  key={cb.comboId}
                  combo={cb}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        )}

        {/* Section: Courses Grid for this Level & Subject */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-zinc-900">
                {selectedSubject === 'All' ? `All ${selectedLevel} Courses` : `${selectedSubject} Batches`}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Showing {filteredCourses.length} verified courses from top faculty mentors
              </p>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
              <BookOpen className="w-12 h-12 text-zinc-300 mx-auto" />
              <h3 className="font-serif font-bold text-lg text-zinc-800">No batches match this filter</h3>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                Try clearing your subject filter or selecting another target attempt.
              </p>
              <Button variant="secondary" size="sm" onClick={() => setSelectedSubject('All')}>
                View All {selectedLevel} Courses
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map(c => (
                <CourseCard
                  key={c.courseId}
                  course={c}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          )}
        </div>

        {/* Section: Faculty Directory for this Level */}
        {faculties.length > 0 && (
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-zinc-900 flex items-center">
                  <Users className="w-6 h-6 mr-2 text-zinc-700" />
                  Top {selectedLevel} Faculty Mentors
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Learn from India&rsquo;s most renowned chartered accountants and educators
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('faculty')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Faculty Directory
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {faculties.slice(0, 4).map(f => (
                <div
                  key={f.facultyId}
                  onClick={() => onNavigate('faculty-profile', { facultyId: f.facultyId })}
                  className="p-4 rounded-xl border border-zinc-200 hover:border-zinc-900 transition-all cursor-pointer group bg-zinc-50/50 hover:bg-white text-center space-y-2"
                >
                  <img
                    src={f.imageUrl}
                    alt={f.facultyName}
                    className="w-16 h-16 rounded-full mx-auto object-cover border-2 border-zinc-200 group-hover:border-zinc-900 transition-all"
                  />
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-zinc-900 group-hover:text-amber-600 transition-colors">
                      {f.facultyName}
                    </h4>
                    <p className="text-[11px] text-zinc-500 truncate mt-0.5 font-medium">
                      {f.subjects.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center justify-center space-x-1 text-amber-500 text-xs font-bold pt-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{(f.rating || 4.9).toFixed(1)}</span>
                    <span className="text-zinc-400 text-[10px]">({f.totalStudents?.toLocaleString('en-IN')}+ students)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: ICAI Preparation Guidelines & FAQs */}
        <div className="bg-zinc-900 text-white rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h3 className="font-serif text-2xl font-bold text-white flex items-center">
              <HelpCircle className="w-6 h-6 mr-2 text-amber-400" />
              Frequently Asked Questions for {selectedLevel}
            </h3>
            <p className="text-xs text-zinc-400">
              Key insights into study preparation, serial key validity, and delivery
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700 space-y-1.5">
              <h4 className="font-bold text-white text-sm">When will I receive my serial key after order?</h4>
              <p className="text-zinc-300 leading-relaxed">
                Serial activation keys are generated directly via authorized provider APIs within 2 to 24 hours of verified payment.
              </p>
            </div>
            <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700 space-y-1.5">
              <h4 className="font-bold text-white text-sm">Are physical study books included in {selectedLevel} courses?</h4>
              <p className="text-zinc-300 leading-relaxed">
                Yes! All full regular and combo courses include official printed color hardcopy books delivered via express courier with real-time tracking.
              </p>
            </div>
            <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700 space-y-1.5">
              <h4 className="font-bold text-white text-sm">Can I switch between laptop and mobile devices?</h4>
              <p className="text-zinc-300 leading-relaxed">
                Most player software (VSmart Player, BB Player, Aldine Player) supports seamless single-device activation on Windows Laptop or Android Mobile/Tablet.
              </p>
            </div>
            <div className="bg-zinc-800/80 p-4 rounded-xl border border-zinc-700 space-y-1.5">
              <h4 className="font-bold text-white text-sm">How do doubts get resolved by faculty?</h4>
              <p className="text-zinc-300 leading-relaxed">
                Students receive access to faculty-monitored Telegram discussion groups, live doubt sessions, and WhatsApp faculty helpline numbers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
