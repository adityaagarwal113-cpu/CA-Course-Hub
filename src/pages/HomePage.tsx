import React, { useState } from 'react';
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
  MessageSquare,
  Lock,
  Headphones,
  Check
} from 'lucide-react';
import { PageView, CALevel } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { FacultyCard } from '../components/FacultyCard';
import { LevelBadge, DiscountBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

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

  // Dynamic filtered lists from DataService
  const allCourses = DataService.getCourses();
  const allCombos = DataService.getCombos();
  const allFaculties = DataService.getFaculties();
  const allProviders = DataService.getProviders();

  // Filter courses by level if selected
  const levelFilteredCourses = selectedLevel === 'All'
    ? allCourses
    : allCourses.filter(c => c.level === selectedLevel);

  const popularCourses = levelFilteredCourses.filter(c => c.featured || (c.averageRating && c.averageRating >= 4.7)).slice(0, 4);
  const bestCombos = (selectedLevel === 'All' ? allCombos : allCombos.filter(c => c.level === selectedLevel)).slice(0, 2);
  const popularFaculties = allFaculties.slice(0, 4);
  const topDiscounts = [...levelFilteredCourses].sort((a, b) => b.discountPercentage - a.discountPercentage).slice(0, 4);
  const newBatches = [...levelFilteredCourses].reverse().slice(0, 4);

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

  const faqs = [
    {
      q: 'How does CA Course Hub offer lower partner prices?',
      a: 'We are official bulk distribution partners for top CA faculties and institutes (VSmart Academy, Aldine CA, BB Virtuals, etc.). Because we process thousands of student enrollments directly, we pass authorized institutional discounts and special combo pricing directly to CA students without middleman markups.'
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
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white pt-12 pb-20 sm:pt-16 sm:pb-28">
        {/* Subtle Background Geometry */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#818cf8_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Trust Pill */}
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-3.5 py-1.5 rounded-full text-indigo-300 text-xs font-bold tracking-wide backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>India&rsquo;s Leading Authorized CA Education Marketplace</span>
          </div>

          {/* Main Hero Typography */}
          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight sm:leading-[1.15]">
              Find the right CA course at a <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-indigo-200 to-emerald-300">better price</span>.
            </h1>
            <p className="text-base sm:text-xl text-slate-300 font-sans max-w-2xl mx-auto font-normal leading-relaxed">
              Compare faculties, courses and partner prices in one place. Instant official LMS serial keys and doorstep courier books.
            </p>
          </div>

          {/* Level Switcher Selector Tabs */}
          <div className="flex justify-center">
            <div className="inline-flex p-1.5 bg-slate-800/90 border border-slate-700/80 rounded-2xl gap-1.5 shadow-lg backdrop-blur-md">
              {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => onSelectLevel(lvl)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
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
              className="relative flex items-center bg-white rounded-2xl p-2 shadow-2xl border border-slate-100 focus-within:ring-4 focus-within:ring-indigo-500/20 transition-all"
            >
              <div className="pl-3.5 pr-2 text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search subject, faculty or course..."
                className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 text-sm sm:text-base font-medium focus:outline-none py-2"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="rounded-xl px-5 py-2.5 font-bold shrink-0"
              >
                Search
              </Button>
            </form>

            {/* Quick Suggested Tags */}
            <div className="flex items-center justify-center flex-wrap gap-2 pt-3 text-xs text-slate-400">
              <span className="font-semibold text-slate-300">Popular:</span>
              {quickSearchTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    setSearchQuery(tag);
                    onNavigate('all-courses', { search: tag, level: selectedLevel });
                  }}
                  className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700 transition cursor-pointer text-[11px]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Trust Guarantees Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 max-w-4xl mx-auto text-left">
            <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-2xl backdrop-blur-xs flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">100% Genuine Keys</h5>
                <p className="text-[11px] text-slate-400">Direct from institutes</p>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-2xl backdrop-blur-xs flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 shrink-0">
                <Percent className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Lowest Partner Rates</h5>
                <p className="text-[11px] text-slate-400">Save up to 40%</p>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-2xl backdrop-blur-xs flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 shrink-0">
                <Truck className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Express Delivery</h5>
                <p className="text-[11px] text-slate-400">Tracked book courier</p>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 p-3.5 rounded-2xl backdrop-blur-xs flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
                <Headphones className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white">Faculty Doubt Support</h5>
                <p className="text-[11px] text-slate-400">Telegram & live sessions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        
        {/* SECTION 1: POPULAR COURSES */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Verified High-Rating Batches</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Popular Courses
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('all-courses', { level: selectedLevel })}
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

        {/* SECTION 2: BEST COMBOS */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-purple-600 text-xs font-bold uppercase tracking-wider mb-1">
                <Layers className="w-4 h-4" />
                <span>Maximum Savings & Unified Study Material</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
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
            {bestCombos.map(combo => (
              <ComboCard
                key={combo.comboId}
                combo={combo}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>

        {/* SECTION 3: POPULAR FACULTIES */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-amber-600 text-xs font-bold uppercase tracking-wider mb-1">
                <Award className="w-4 h-4" />
                <span>India&rsquo;s Foremost Mentors</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Popular Faculties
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
            {popularFaculties.map(faculty => (
              <FacultyCard
                key={faculty.facultyId}
                faculty={faculty}
                onSelectFaculty={id => onNavigate('faculty-profile', { facultyId: id })}
              />
            ))}
          </div>
        </section>

        {/* SECTION 4: BIGGEST DISCOUNTS */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-rose-600 text-xs font-bold uppercase tracking-wider mb-1">
                <Flame className="w-4 h-4" />
                <span>Limited-Time Institutional Offers</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Biggest Discounts
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('all-courses', { sortBy: 'discount', level: selectedLevel })}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View All Discounted Batches
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topDiscounts.map(course => (
              <CourseCard
                key={course.courseId}
                course={course}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>

        {/* SECTION 5: NEW BATCHES */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1">
                <Zap className="w-4 h-4" />
                <span>Freshly Recorded for Upcoming Attempts</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                New Courses & Batches
              </h2>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('all-courses', { sortBy: 'newest', level: selectedLevel })}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              View Latest Batches
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newBatches.map(course => (
              <CourseCard
                key={course.courseId}
                course={course}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>

        {/* SECTION 6: HOW IT WORKS (4 STEPS) */}
        <section className="bg-slate-50 rounded-3xl p-8 sm:p-12 border border-slate-200/80 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">
              Seamless Student Journey
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              How CA Course Hub Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Enrolling in your preferred CA coaching is fast, transparent, and completely digitized.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                1
              </div>
              <h4 className="font-serif font-bold text-base text-slate-900">
                Choose Batch & Mode
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Compare faculties, select Google Drive / Pen Drive mode, choose your attempt date and view duration.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                2
              </div>
              <h4 className="font-serif font-bold text-base text-slate-900">
                Instant UPI Payment
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pay using GPay, PhonePe, Paytm, or BHIM QR code with 0% extra gateway fees and instant receipt generation.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                3
              </div>
              <h4 className="font-serif font-bold text-base text-slate-900">
                Get Serial Key & Links
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive official LMS serial keys, player installation guide, and Google Drive links instantly in your student portal.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
                4
              </div>
              <h4 className="font-serif font-bold text-base text-slate-900">
                Books Delivered & Study
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Hardcopy textbook sets dispatched via express courier with live AWB tracking. Join official faculty Telegram doubt groups.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 7: WHY CHOOSE US */}
        <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-xl space-y-8 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider">
              Authorized Education Distribution
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
              Why CA Students Trust Us
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              We work directly with authorized institutes to eliminate uncertainty, fake keys, and delayed book shipments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 relative z-10">
            <div className="bg-slate-800/80 border border-slate-700/80 p-6 rounded-2xl space-y-3">
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
              <h4 className="font-serif font-bold text-base text-white">100% Genuine Serial Keys</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Direct integration with faculty player servers. Never risk account bans or revoked software licenses.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 p-6 rounded-2xl space-y-3">
              <Percent className="w-8 h-8 text-indigo-400" />
              <h4 className="font-serif font-bold text-base text-white">Price Transparency</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Compare MRP vs Partner Price side-by-side. Get the best combo bundles with guaranteed highest discounts.
              </p>
            </div>

            <div className="bg-slate-800/80 border border-slate-700/80 p-6 rounded-2xl space-y-3">
              <Truck className="w-8 h-8 text-purple-400" />
              <h4 className="font-serif font-bold text-base text-white">Direct Courier Dispatch</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Books shipped directly from faculty warehouses with automated SMS alerts and live AWB tracking.
              </p>
            </div>
          </div>

          {/* Partner institutes grid */}
          <div className="pt-4 border-t border-slate-800 relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3">
              Authorized Distribution For:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {allProviders.map(prov => (
                <div
                  key={prov.providerId}
                  onClick={() => onNavigate('provider-profile', { providerId: prov.providerId })}
                  className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 p-3 rounded-xl flex items-center space-x-3 cursor-pointer transition"
                >
                  <img src={prov.logoUrl} alt={prov.providerName} className="w-8 h-8 rounded-lg object-cover" />
                  <div className="overflow-hidden">
                    <h5 className="font-bold text-xs text-white truncate">{prov.providerName}</h5>
                    <span className="text-[10px] text-emerald-400 font-semibold">Official Partner →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 8: STUDENT TESTIMONIALS */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-amber-600 uppercase tracking-wider">
              Student Success Stories
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Trusted by Thousands of CA Aspirants
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {studentTestimonials.map((t, idx) => (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{t.name}</h4>
                    <span className="text-[11px] text-slate-500">{t.role}</span>
                  </div>
                  <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200">
                    {t.rank}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 9: COMPREHENSIVE FAQ ACCORDION */}
        <section className="bg-slate-50 rounded-3xl p-6 sm:p-10 border border-slate-200 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">
              Got Questions?
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs transition-all"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-serif font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-indigo-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
};
