import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Award, 
  Flame, 
  BookOpen, 
  Layers, 
  Zap, 
  CheckCircle2, 
  Star, 
  Building2, 
  Users, 
  Percent, 
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Clock,
  Scale,
  GraduationCap,
  Headphones,
  Tag,
  TrendingDown
} from 'lucide-react';
import { PageView, CALevel, Course, Combo, Faculty, HeroBannerConfig } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { FacultyCard } from '../components/FacultyCard';
import { Button } from '../components/ui/Button';
import { LatestUpdatesSection } from '../components/home/LatestUpdatesSection';
import { ResourcesSection } from '../components/home/ResourcesSection';
import { TrustSection } from '../components/home/TrustSection';
import { HowItWorksSection } from '../components/home/HowItWorksSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { FaqSection } from '../components/home/FaqSection';
import { SupportCtaSection } from '../components/home/SupportCtaSection';
import { NewsletterSection } from '../components/home/NewsletterSection';

interface HomePageProps {
  onNavigate: (page: PageView, params?: any) => void;
  selectedLevel: CALevel | 'All';
  onSelectLevel: (level: CALevel | 'All') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  selectedLevel,
  onSelectLevel,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [heroBanner, setHeroBanner] = useState<HeroBannerConfig>(DataService.getHeroBanner());
  
  const [popularCourses, setPopularCourses] = useState<Course[]>([]);
  const [bestValueCourses, setBestValueCourses] = useState<Course[]>([]);
  const [priceDrops, setPriceDrops] = useState<Course[]>([]);
  const [recentCourses, setRecentCourses] = useState<Course[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Course[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [compareCount, setCompareCount] = useState(0);

  const loadData = () => {
    setHeroBanner(DataService.getHeroBanner());
    const level = selectedLevel === 'All' ? undefined : selectedLevel;
    setPopularCourses(DataService.getPopularCourses(level, 4));
    setBestValueCourses(DataService.getBestValueCourses(level, 4));
    setPriceDrops(DataService.getRecentPriceDrops(level, 4));
    setRecentlyViewed(DataService.getRecentlyViewed());
    setCompareCount(DataService.getCompareCount());
    
    // Combos filtered by level
    const allCombos = DataService.getCombos().filter(cb => cb.active !== false);
    setCombos(level ? allCombos.filter(cb => cb.level === level).slice(0, 2) : allCombos.slice(0, 2));

    // Faculty list
    setFaculties(DataService.getFaculties().slice(0, 4));

    // Newest batches
    const allCourses = DataService.getCourses().filter(c => c.active !== false);
    const lvlCourses = level ? allCourses.filter(c => c.level === level) : allCourses;
    setRecentCourses([...lvlCourses].reverse().slice(0, 4));
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, [selectedLevel]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('all-courses', { search: searchQuery.trim(), level: selectedLevel });
    }
  };

  const quickSearchTags = [
    'Direct Tax (BB Sir)',
    'Financial Reporting',
    'Audit (Shubham Keswani)',
    'Costing (Purushottam Sir)',
    'Law (Harsh Gupta)',
    'Advanced Accounting'
  ];

  const providers = DataService.getProviders();

  const faqs = [
    {
      q: 'How does CA Course Hub offer lower partner prices?',
      a: 'We are official authorized bulk distribution partners for top CA faculties and institutes (VSmart Academy, Aldine CA, BB Virtuals, etc.). Because we process thousands of student enrollments directly, we pass authorized institutional discounts and special combo pricing directly to CA students without middleman markups.'
    },
    {
      q: 'When and how do I receive my lecture serial key and software?',
      a: 'Your official software license key and player download links are provisioned directly to your registered email and student dashboard immediately upon order confirmation. You can activate lectures on Windows PC, Laptop, Android, or iOS depending on your selected mode.'
    },
    {
      q: 'How are physical hardcopy books delivered?',
      a: 'All printed study material, question banks, and charts are dispatched directly from the faculty’s authorized logistics center via premium express courier (BlueDart, DTDC, Express Air) within 24–48 hours. Live courier tracking (AWB) is provided on your order tracking page.'
    },
    {
      q: 'What is the difference between Views and Validity?',
      a: 'Validity refers to the total calendar time you have access to play the course (e.g., 6 Months, 9 Months, or 12 Months). Views refer to the playback duration multiplier (e.g., 1.5 Views on a 3-hour class allows 4.5 hours of total watch time, so you can re-watch complex conceptual sections).'
    },
    {
      q: 'Are all batches updated with the latest ICAI New Scheme curriculum?',
      a: 'Yes, 100% of the batches and combos listed on CA Course Hub are strictly compliant with the ICAI New Scheme of Education and Training, including all relevant statutory amendments, case studies, and latest RTP/MTP discussions.'
    },
    {
      q: 'Do I get faculty doubt resolution and Telegram group access?',
      a: 'Yes. Every enrollment includes direct access to the faculty’s official Telegram doubt discussion groups, live scheduled doubt sessions, and periodic mentor guidance webinars.'
    }
  ];

  const studentTestimonials = [
    {
      name: 'Aditya Singhania',
      role: 'CA Finalist (Nov 2025)',
      rank: 'Exemption in 4 Papers',
      comment: 'Saved over ₹9,000 on my CA Final Group 1 combo with BB Sir and Shubham Sir. Received my serial keys within minutes and hardcopy books arrived in 2 days!',
      rating: 5
    },
    {
      name: 'Pooja Deshmukh',
      role: 'CA Intermediate Rank 18',
      rank: 'AIR 18',
      comment: 'The transparency in comparing faculty view hours, validity, and partner rates helped me pick the right classes without confusion. Outstanding service.',
      rating: 5
    },
    {
      name: 'Rahul Khandelwal',
      role: 'CA Inter Student',
      rank: 'Passed Group 1 with 68%',
      comment: 'Direct UPI checkout was seamless. The tracking dashboard showed courier status at every step. Definitely recommending to all my articleship peers.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-zinc-900 pb-20 space-y-14 sm:space-y-20">
      {/* 1. DYNAMIC HERO SECTION */}
      <section className="relative overflow-hidden bg-zinc-950 text-white pt-12 pb-16 sm:pt-16 sm:pb-24 border-b border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7 relative z-10">
          
          {/* Badge Tag */}
          <div className="inline-flex items-center space-x-2 bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full text-amber-400 text-xs font-bold tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{heroBanner.badgeText || 'ICAI NEW SCHEME 2026–2027 CURRICULUM'}</span>
          </div>

          {/* Heading */}
          <div className="space-y-3 max-w-4xl mx-auto">
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              {heroBanner.title ? (
                heroBanner.title
              ) : (
                <>
                  Find the right CA course at a{' '}
                  <span className="text-amber-400 italic">partner price</span>.
                </>
              )}
            </h1>
            <p className="text-sm sm:text-lg text-zinc-300 font-sans max-w-2xl mx-auto leading-relaxed">
              {heroBanner.subtitle || 'Compare faculties, courses, and partner prices in one place. Direct LMS serial keys and doorstep textbook dispatch.'}
            </p>
          </div>

          {/* Level Switcher Selector Tabs */}
          <div className="flex justify-center">
            <div className="inline-flex p-1 bg-zinc-900 border border-zinc-800 rounded-2xl gap-1 shadow-md">
              {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => onSelectLevel(lvl)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-amber-400 text-zinc-950 shadow-sm font-extrabold'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {lvl === 'All' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Large Hero Search Box */}
          <div className="max-w-2xl mx-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center bg-white rounded-2xl p-2 shadow-xl border border-zinc-200 focus-within:ring-2 focus-within:ring-zinc-900 transition-all"
            >
              <div className="pl-3.5 pr-2 text-zinc-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search subject, faculty, code (e.g. FR, Singhal, BB Sir)..."
                className="w-full bg-transparent text-zinc-900 placeholder:text-zinc-400 text-xs sm:text-sm font-medium focus:outline-none py-2"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="rounded-xl px-5 py-2 text-xs font-bold shrink-0"
              >
                Search
              </Button>
            </form>

            {/* Quick Suggested Tags */}
            <div className="flex items-center justify-center flex-wrap gap-1.5 pt-3 text-xs text-zinc-400">
              <span className="font-semibold text-zinc-400">Popular:</span>
              {quickSearchTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    setSearchQuery(tag);
                    onNavigate('all-courses', { search: tag, level: selectedLevel });
                  }}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white px-2.5 py-1 rounded-lg border border-zinc-800 transition cursor-pointer text-[11px]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Trust Guarantees Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 pt-6 max-w-4xl mx-auto text-left">
            <div className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-zinc-800 text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">100% Genuine Keys</h5>
                <p className="text-[11px] text-zinc-400">Direct LMS activation</p>
              </div>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-zinc-800 text-amber-400 shrink-0">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Partner Pricing</h5>
                <p className="text-[11px] text-zinc-400">Save up to 40%</p>
              </div>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-zinc-800 text-purple-400 shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Courier Delivery</h5>
                <p className="text-[11px] text-zinc-400">Tracked book parcels</p>
              </div>
            </div>

            <div className="bg-zinc-900/90 border border-zinc-800 p-3.5 rounded-2xl flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-zinc-800 text-blue-400 shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Faculty Support</h5>
                <p className="text-[11px] text-zinc-400">Telegram doubt groups</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* RECENTLY VIEWED PRODUCTS SHELF (if any) */}
        {recentlyViewed.length > 0 && (
          <section className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-zinc-700" />
                <h3 className="font-serif font-bold text-lg text-zinc-900">
                  Recently Viewed by You
                </h3>
              </div>
              <span className="text-xs text-zinc-400 font-medium">Continue where you left off</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentlyViewed.map(course => (
                <CourseCard
                  key={course.courseId}
                  course={course}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        )}

        {/* SECTION 1: EXAM ATTEMPT QUICK HUBS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                Exam Attempt Hubs
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Targeted curriculum roadmaps, faculty combinations, and attempt bundles
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => onNavigate('exam-hub', { level: 'CA Final', attempt: 'May 2027' })}
              className="p-5 bg-white rounded-2xl border border-zinc-200 hover:border-zinc-900 transition-all cursor-pointer group shadow-xs hover:shadow-md space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-xs">
                  CF
                </span>
                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  New Scheme
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-zinc-900 group-hover:text-amber-600 transition-colors">
                  CA Final Hub
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Financial Reporting, AFM, Audit, Direct Tax & IDT regular & fast-track batches.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-zinc-900 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Explore CA Final Batches →</span>
              </div>
            </div>

            <div
              onClick={() => onNavigate('exam-hub', { level: 'CA Intermediate', attempt: 'Nov 2026' })}
              className="p-5 bg-white rounded-2xl border border-zinc-200 hover:border-zinc-900 transition-all cursor-pointer group shadow-xs hover:shadow-md space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-indigo-900 text-white flex items-center justify-center font-bold text-xs">
                  CI
                </span>
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                  Group 1 & 2
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-zinc-900 group-hover:text-indigo-600 transition-colors">
                  CA Intermediate Hub
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Adv Accounting, Corporate Law, Costing, Taxation, Audit & FM-SM bundles.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-zinc-900 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Explore CA Inter Batches →</span>
              </div>
            </div>

            <div
              onClick={() => onNavigate('exam-hub', { level: 'CA Foundation', attempt: 'May 2026' })}
              className="p-5 bg-white rounded-2xl border border-zinc-200 hover:border-zinc-900 transition-all cursor-pointer group shadow-xs hover:shadow-md space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold text-xs">
                  FD
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  All 4 Papers
                </span>
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-zinc-900 group-hover:text-emerald-600 transition-colors">
                  CA Foundation Hub
                </h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  Accounting, Business Laws, Quantitative Aptitude & Business Economics.
                </p>
              </div>
              <div className="flex items-center text-xs font-bold text-zinc-900 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Explore Foundation Batches →</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: POPULAR COURSES */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200 pb-3">
            <div>
              <div className="flex items-center space-x-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-0.5">
                <Sparkles className="w-4 h-4" />
                <span>Highest Student Enrollments</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                Popular Courses
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('all-courses', { level: selectedLevel, sortBy: 'popular' })}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View All {selectedLevel !== 'All' ? `${selectedLevel} ` : ''}Courses
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCourses.map(course => (
              <CourseCard
                key={course.courseId}
                course={course}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>

        {/* SECTION 3: BEST VALUE COMBOS */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200 pb-3">
            <div>
              <div className="flex items-center space-x-2 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-0.5">
                <Layers className="w-4 h-4" />
                <span>Save Up To 40% vs Single Purchases</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                Best Combos & Group Bundles
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('combos', { level: selectedLevel })}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View All Combo Packages
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {combos.map(combo => (
              <ComboCard
                key={combo.comboId}
                combo={combo}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>

        {/* SECTION 4: BIGGEST SAVINGS & PRICE DROPS */}
        {priceDrops.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200 pb-3">
              <div>
                <div className="flex items-center space-x-2 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-0.5">
                  <TrendingDown className="w-4 h-4" />
                  <span>Recent Partner Rate Reductions</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                  Biggest Savings & Price Drops
                </h2>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('all-courses', { sortBy: 'discount', level: selectedLevel })}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                View Highest Discounts
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {priceDrops.map(course => (
                <CourseCard
                  key={course.courseId}
                  course={course}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        )}

        {/* SECTION 5: POPULAR FACULTY MENTORS */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200 pb-3">
            <div>
              <div className="flex items-center space-x-2 text-amber-700 text-xs font-bold uppercase tracking-wider mb-0.5">
                <Award className="w-4 h-4" />
                <span>India&rsquo;s Foremost Chartered Educators</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
                Top Faculty Mentors
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('faculty')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explore Faculty Directory
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {faculties.map(faculty => (
              <FacultyCard
                key={faculty.facultyId}
                faculty={faculty}
                onSelectFaculty={id => onNavigate('faculty-profile', { facultyId: id })}
              />
            ))}
          </div>
        </section>

        {/* SECTION 6: LATEST UPDATES (ICAI & BATCH ANNOUNCEMENTS) */}
        <LatestUpdatesSection onNavigate={onNavigate} />

        {/* SECTION 7: STUDY GUIDES & FACULTY COMPARISON MATRIX */}
        <ResourcesSection onNavigate={onNavigate} />

        {/* SECTION 8: 6 TRUST PILLARS */}
        <TrustSection />

        {/* SECTION 9: 7-STEP HOW IT WORKS */}
        <HowItWorksSection onNavigate={onNavigate} />

        {/* SECTION 10: AUTHORIZED PARTNERS */}
        <section className="bg-zinc-900 text-white rounded-2xl p-6 sm:p-10 border border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1">
                Official Distribution Network
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Authorized Institute Partners
              </h3>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm">
              We work directly with faculty academies to eliminate fake keys and provide direct doorstep book fulfillment.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {providers.map(prov => (
              <div
                key={prov.providerId}
                onClick={() => onNavigate('provider-profile', { providerId: prov.providerId })}
                className="bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 p-4 rounded-xl flex items-center space-x-3 cursor-pointer transition"
              >
                <img src={prov.logoUrl} alt={prov.providerName} className="w-9 h-9 rounded-lg object-cover bg-white p-0.5" />
                <div className="overflow-hidden">
                  <h5 className="font-bold text-xs text-white truncate">{prov.providerName}</h5>
                  <span className="text-[10px] text-emerald-400 font-semibold">Official Partner →</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 11: STUDENT TESTIMONIALS & RANKERS */}
        <TestimonialsSection onNavigate={onNavigate} />

        {/* SECTION 12: COMPREHENSIVE FAQ ACCORDION */}
        <FaqSection onNavigate={onNavigate} />

        {/* SECTION 13: STUDENT COUNSELING & SUPPORT CTA */}
        <SupportCtaSection onNavigate={onNavigate} />

        {/* SECTION 14: NEWSLETTER & ICAI ALERTS DIGEST */}
        <NewsletterSection />

      </div>
    </div>
  );
};

