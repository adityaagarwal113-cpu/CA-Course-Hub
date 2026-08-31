import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Calendar, 
  MonitorPlay, 
  Eye, 
  Clock, 
  BookOpen, 
  CheckCircle2, 
  ShoppingCart, 
  ArrowRight, 
  Sparkles, 
  Truck, 
  Award, 
  Share2, 
  FileText, 
  Heart, 
  Scale, 
  Bell, 
  Star, 
  Zap, 
  Building2, 
  User, 
  Layers, 
  X, 
  MessageSquare,
  Flame,
  Check,
  CheckCheck,
  Download,
  Headphones,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { PageView, Course, CourseMode, CourseReview, Combo } from '../types';
import { DataService } from '../services/dataService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { LevelBadge, DiscountBadge, ProductBadge, AvailabilityBadge, BestForPill } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { Modal } from '../components/ui/Modal';

interface CourseDetailsPageProps {
  courseId: string;
  onNavigate: (page: PageView, params?: any) => void;
}

export const CourseDetailsPage: React.FC<CourseDetailsPageProps> = ({
  courseId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { addItem, addCourse } = useCart();
  const studentId = user?.uid || 'std_demo_1';

  const course = DataService.getCourseById(courseId) || DataService.getCourses()[0];
  const faculty = DataService.getFacultyById(course.facultyId);
  const provider = DataService.getProviderById(course.providerId);

  // User selectable options on details page
  const [selectedMode, setSelectedMode] = useState<CourseMode>(course.mode);
  const [selectedAttempt, setSelectedAttempt] = useState<string>(course.attempt);
  const [selectedValidity, setSelectedValidity] = useState<string>(course.validity);
  const [selectedViews, setSelectedViews] = useState<string>(course.views);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  // Wishlist & Compare State
  const [isInCompare, setIsInCompare] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);

  // Alert Modal
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertTargetPrice, setAlertTargetPrice] = useState(Math.round(course.partnerPrice * 0.9));
  const [alertTargetAttempt, setAlertTargetAttempt] = useState(course.attempt);
  const [alertEmail, setAlertEmail] = useState(user?.email || '');
  const [alertSuccess, setAlertSuccess] = useState(false);

  // Reviews State & Modal
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // FAQs
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const checkState = () => {
    setIsInCompare(DataService.isInCompare(course.courseId));
    setIsInWishlist(DataService.isInWishlist(course.courseId, studentId));
    setReviews(DataService.getProductReviews(course.courseId));
  };

  useEffect(() => {
    checkState();
    const unsub = DataService.subscribeToData?.(checkState);
    return () => {
      if (unsub) unsub();
    };
  }, [course.courseId, user]);

  const relatedCourses = DataService.getCourses()
    .filter(c => c.courseId !== course.courseId && (c.level === course.level || c.facultyId === course.facultyId))
    .slice(0, 3);

  const relatedCombos = DataService.getCombos()
    .filter(cmb => cmb.facultyName.includes(course.facultyName) || cmb.level === course.level)
    .slice(0, 2);

  const handleToggleCompare = () => {
    if (isInCompare) {
      DataService.removeFromCompare(course.courseId);
    } else {
      const added = DataService.addToCompare(course.courseId);
      if (!added) {
        alert('You can compare a maximum of 4 courses at a time.');
      }
    }
    checkState();
  };

  const handleToggleWishlist = () => {
    DataService.toggleWishlist(course.courseId, 'course', studentId);
    checkState();
  };

  const handleAddToCart = () => {
    if (addItem) {
      addItem(course, 'course', selectedMode, selectedAttempt, selectedValidity, selectedViews);
    } else {
      addCourse(course, {
        mode: selectedMode,
        attempt: selectedAttempt,
        validity: selectedValidity,
        views: selectedViews,
      });
    }
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    onNavigate('checkout', {
      singleItem: course,
      itemType: 'course',
      options: {
        mode: selectedMode,
        attempt: selectedAttempt,
        validity: selectedValidity,
        views: selectedViews,
      }
    });
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: course.courseName,
        text: `Check out ${course.courseName} by ${course.facultyName} on CA Course Hub!`,
        url: shareUrl
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.createProductAlert({
      studentId,
      studentEmail: alertEmail,
      productId: course.courseId,
      productType: 'course',
      productTitle: course.courseName,
      alertType: 'PRICE_DROP',
      targetPrice: Number(alertTargetPrice),
      targetAttempt: alertTargetAttempt
    });
    setAlertSuccess(true);
    setTimeout(() => {
      setAlertSuccess(false);
      setShowAlertModal(false);
    }, 2000);
  };

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) return;

    DataService.submitReview({
      productId: course.courseId,
      productType: 'course',
      productTitle: course.courseName,
      studentId,
      studentName: user?.email ? user.email.split('@')[0] : 'CA Student',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      isVerifiedPurchase: true,
      orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000)
    });

    setReviewSubmitted(true);
    setTimeout(() => {
      setReviewSubmitted(false);
      setShowReviewModal(false);
      setReviewTitle('');
      setReviewComment('');
      checkState();
    }, 2000);
  };

  const savings = Math.max(0, course.mrp - course.partnerPrice);
  const discountPercent = course.discountPercentage || Math.round((savings / (course.mrp || 1)) * 100);

  const courseFaqs = [
    {
      q: 'What is included in the hardcopy study material?',
      a: 'You will receive the complete multi-colored concept book, Question Bank with past 10 RTP/MTP/Exam questions solved under the ICAI New Scheme, and summary revision charts.'
    },
    {
      q: 'How do I activate the course on my Windows Laptop or Phone?',
      a: 'You will receive a 16-character serial key via email. Simply download the player software from the provided link, enter your registered email and serial key, and all encrypted lecture files will be unlocked.'
    },
    {
      q: 'Can I extend validity if my attempt gets postponed?',
      a: 'Yes, validity extension is provided directly through authorized partner support at standard nominal institute renewal charges.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('all-courses', { level: course.level })}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-600 hover:text-slate-950 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {course.level} Batches</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleCompare}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              isInCompare
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-600 hover:text-indigo-600'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isInCompare ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            onClick={handleToggleWishlist}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              isInWishlist
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white text-slate-700 border-slate-300 hover:border-rose-500 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-white' : ''}`} />
            <span>{isInWishlist ? 'Wishlisted' : 'Wishlist'}</span>
          </button>

          <button
            onClick={handleShare}
            className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT 2 COLS: OVERVIEW, OPTIONS SELECTOR & TABS */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge level={course.level} size="md" />
                <span className="bg-zinc-100 text-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-lg border border-zinc-200">
                  {course.subject}
                </span>
                {course.availability && course.availability !== 'Available' && (
                  <AvailabilityBadge availability={course.availability} />
                )}
                {course.badges && course.badges.map((b) => (
                  <ProductBadge key={`${course.courseId}-badge-${b}`} badge={b} size="md" />
                ))}
                {course.featured && !course.badges?.length && (
                  <span className="bg-amber-400 text-zinc-950 text-xs font-bold px-2.5 py-1 rounded-lg shadow-xs flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1" />
                    BESTSELLER BATCH
                  </span>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900 leading-tight">
                {course.courseName}
              </h1>

              {/* Best For Recommendation */}
              {course.bestFor && course.bestFor.length > 0 && (
                <div className="pt-1">
                  <BestForPill text={course.bestFor[0]} />
                </div>
              )}

              {/* Tags */}
              {course.tags && course.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {course.tags.map((t) => (
                    <span key={`${course.courseId}-tag-${t}`} className="text-xs bg-zinc-100 text-zinc-700 px-2.5 py-0.5 rounded-full font-medium border border-zinc-200">
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {/* Faculty & Rating Strip */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 pt-1">
                <button
                  onClick={() => onNavigate('faculty-profile', { facultyId: course.facultyId })}
                  className="flex items-center space-x-2 text-indigo-600 font-bold hover:underline cursor-pointer"
                >
                  <Award className="w-4 h-4 text-indigo-600" />
                  <span>By {course.facultyName}</span>
                </button>

                <div className="flex items-center space-x-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-slate-900">{(course.averageRating || 4.8).toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({reviews.length + (course.reviewsCount || 48)} reviews)</span>
                </div>

                <div className="flex items-center space-x-1 text-slate-600">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>Authorized Partner: <strong>{provider?.providerName || 'VSmart Academy'}</strong></span>
                </div>
              </div>
            </div>

            {/* Media Banner */}
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
              <img
                src={course.imageUrl}
                alt={course.courseName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    ICAI New Scheme 2026 Batch
                  </span>
                  <h4 className="font-serif font-bold text-lg text-white">Full In-Depth Coverage + Solved Question Bank</h4>
                </div>
              </div>
            </div>

            {/* Configurable Variant Selector Options */}
            <div className="bg-slate-50/80 rounded-2xl p-5 sm:p-6 border border-slate-200/80 space-y-6">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Customize Your Learning Package
              </h3>

              {/* 1. Mode Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Delivery Mode (Select One)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['Google Drive', 'Pen Drive', 'Mobile App', 'Live Stream'] as CourseMode[]).map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSelectedMode(mode)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        selectedMode === mode
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <MonitorPlay className={`w-4 h-4 mb-1.5 ${selectedMode === mode ? 'text-white' : 'text-indigo-600'}`} />
                      <span className="text-xs font-bold leading-tight">{mode}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Target Attempt */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Target Exam Attempt
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['May 2026', 'Nov 2026', 'May 2027'].map(att => (
                    <button
                      key={att}
                      type="button"
                      onClick={() => setSelectedAttempt(att)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer text-xs font-bold ${
                        selectedAttempt === att
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {att}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Validity & Views */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Course Validity
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['6 Months', '9 Months', '12 Months'].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSelectedValidity(val)}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer text-xs font-bold ${
                          selectedValidity === val
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Watch Time Views
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['1.5 Views', '1.8 Views', 'Unlimited'].map(vw => (
                      <button
                        key={vw}
                        type="button"
                        onClick={() => setSelectedViews(vw)}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer text-xs font-bold ${
                          selectedViews === vw
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {vw}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TABBED SECTIONS */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
            <Tabs defaultValue="highlights">
              <TabsList>
                <TabsTrigger value="highlights" icon={<Sparkles className="w-3.5 h-3.5" />}>
                  Highlights
                </TabsTrigger>
                <TabsTrigger value="curriculum" icon={<BookOpen className="w-3.5 h-3.5" />}>
                  Curriculum & Books
                </TabsTrigger>
                <TabsTrigger value="faculty" icon={<Award className="w-3.5 h-3.5" />}>
                  Faculty Bio
                </TabsTrigger>
                <TabsTrigger value="reviews" icon={<Star className="w-3.5 h-3.5" />}>
                  Reviews ({reviews.length + (course.reviewsCount || 48)})
                </TabsTrigger>
                <TabsTrigger value="faqs" icon={<HelpCircle className="w-3.5 h-3.5" />}>
                  FAQs
                </TabsTrigger>
              </TabsList>

              {/* TAB 1: Highlights */}
              <TabsContent value="highlights" className="space-y-6 pt-2">
                <div className="space-y-3">
                  <h4 className="font-serif text-lg font-bold text-slate-900">
                    Batch Features & Syllabus Coverage
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {course.description ||
                      'Comprehensive course batch covering full concept explanation, step-by-step practical problem solving, ICAI study material illustrations, previous examination questions, and mock test papers designed strictly under the New ICAI Scheme.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    '100% Updated with ICAI New Scheme & latest statutory amendments',
                    'Multi-Colored Concept Theory & Summary Chartbook provided',
                    'Dedicated Telegram Doubt Solving Group directly monitored by faculty',
                    '10+ Topic-wise Unit Tests with personalized model evaluation answers',
                    'Fast 1.5x / 1.8x / 2.0x playback support on Laptop and Mobile',
                    'Free periodic RTP / MTP revision booster marathon sessions'
                  ].map((feat) => (
                    <div key={`${course.courseId}-feat-${feat}`} className="flex items-start space-x-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-800 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* TAB 2: Curriculum & Books */}
              <TabsContent value="curriculum" className="space-y-6 pt-2">
                <div className="space-y-4">
                  <h4 className="font-serif text-lg font-bold text-slate-900">
                    Study Material Included in Physical Kit
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-2">
                      <BookOpen className="w-8 h-8 text-indigo-600 mx-auto" />
                      <h5 className="font-bold text-xs text-slate-900">Vol 1 & 2 Concept Books</h5>
                      <p className="text-[11px] text-slate-500">Comprehensive handwritten concept digest & examples</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-2">
                      <FileText className="w-8 h-8 text-emerald-600 mx-auto" />
                      <h5 className="font-bold text-xs text-slate-900">Comprehensive Question Bank</h5>
                      <p className="text-[11px] text-slate-500">Over 600+ solved exam & case scenario questions</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center space-y-2">
                      <Sparkles className="w-8 h-8 text-amber-600 mx-auto" />
                      <h5 className="font-bold text-xs text-slate-900">Summary Wall Charts</h5>
                      <p className="text-[11px] text-slate-500">Quick last-day revision mindmaps for rapid review</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 3: Faculty Bio */}
              <TabsContent value="faculty" className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row items-start gap-5 p-5 bg-slate-50 rounded-2xl border border-slate-200">
                  <img
                    src={faculty?.imageUrl || course.imageUrl}
                    alt={course.facultyName}
                    className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="space-y-2">
                    <h4 className="font-serif text-lg font-bold text-slate-900">{course.facultyName}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {faculty?.description || 'Renowned Chartered Accountant and veteran faculty known for conceptual clarity, exam-oriented frameworks, and mentoring rank holders across India.'}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-slate-700">
                      <span>Experience: {faculty?.experience || '12+ Years'}</span>
                      <span>•</span>
                      <span>Subjects: {faculty?.subjects?.join(', ') || course.subject}</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 4: Reviews */}
              <TabsContent value="reviews" className="space-y-6 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h4 className="font-serif text-lg font-bold text-slate-900">Student Verified Reviews</h4>
                    <p className="text-xs text-slate-500">Real feedback from students who purchased this batch</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReviewModal(true)}
                  >
                    Write a Review
                  </Button>
                </div>

                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <div className="p-6 bg-slate-50 rounded-2xl text-center space-y-2">
                      <p className="text-xs text-slate-500 font-medium">
                        Be the first student to review this batch after purchase!
                      </p>
                    </div>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev.id || `${course.courseId}-review-${rev.studentName}`} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-xs text-slate-900">{rev.studentName}</span>
                            {rev.isVerifiedPurchase && (
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded flex items-center">
                                <CheckCheck className="w-3 h-3 mr-0.5" />
                                Verified Buyer
                              </span>
                            )}
                          </div>
                          <div className="flex text-amber-400">
                            {[1, 2, 3, 4, 5].map((starNum) => (
                              <Star
                                key={`${rev.id || 'rev'}-star-${starNum}`}
                                className={`w-3.5 h-3.5 ${
                                  starNum <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <h5 className="font-bold text-xs text-slate-900">{rev.title}</h5>
                        <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* TAB 5: FAQs */}
              <TabsContent value="faqs" className="space-y-4 pt-2">
                {courseFaqs.map((faq) => (
                  <div key={`${course.courseId}-faq-${faq.q}`} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                    <h5 className="font-serif font-bold text-xs sm:text-sm text-slate-900">{faq.q}</h5>
                    <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </div>

          {/* Related Combos & Courses */}
          {relatedCombos.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Recommended Combos with {course.facultyName}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedCombos.map(combo => (
                  <ComboCard key={combo.comboId} combo={combo} onNavigate={onNavigate} />
                ))}
              </div>
            </div>
          )}

          {relatedCourses.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Other Popular {course.level} Batches
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedCourses.map(c => (
                  <CourseCard key={c.courseId} course={c} onNavigate={onNavigate} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 1 COL: STICKY PRICING & PURCHASE BOX */}
        <div className="lg:sticky lg:top-24 space-y-6">
          <div className="bg-white rounded-3xl border-2 border-indigo-500/30 p-6 sm:p-7 space-y-6 shadow-xl shadow-indigo-950/5">
            {/* Pricing Section */}
            <div className="space-y-2 border-b border-slate-100 pb-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Partner Pricing
                </span>
                <DiscountBadge discountPercentage={discountPercent} />
              </div>

              <div className="flex items-baseline space-x-3">
                <span className="text-3xl sm:text-4xl font-black text-slate-950 font-sans tracking-tight">
                  ₹{course.partnerPrice.toLocaleString('en-IN')}
                </span>
                {course.mrp > course.partnerPrice && (
                  <span className="text-sm sm:text-base text-slate-400 line-through font-medium">
                    ₹{course.mrp.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              {savings > 0 && (
                <div className="bg-emerald-50 text-emerald-800 p-2 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 border border-emerald-200">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>You save ₹{savings.toLocaleString('en-IN')} on this batch</span>
                </div>
              )}
            </div>

            {/* Selected Options Summary */}
            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <span className="font-bold text-slate-900 block text-[11px] uppercase tracking-wider">
                Current Configuration:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>• Mode: <strong className="text-slate-900">{selectedMode}</strong></div>
                <div>• Attempt: <strong className="text-slate-900">{selectedAttempt}</strong></div>
                <div>• Validity: <strong className="text-slate-900">{selectedValidity}</strong></div>
                <div>• Views: <strong className="text-slate-900">{selectedViews}</strong></div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="space-y-3">
              <Button
                variant="gradient"
                size="lg"
                onClick={handleBuyNow}
                className="w-full text-base font-extrabold shadow-lg shadow-indigo-600/30"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Buy Now (Direct UPI)
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={handleAddToCart}
                className={`w-full font-bold ${isAddedToCart ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : ''}`}
                leftIcon={
                  isAddedToCart ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ShoppingCart className="w-4 h-4" />
                  )
                }
              >
                {isAddedToCart ? 'Added to Cart' : 'Add to Cart'}
              </Button>
            </div>

            {/* Price drop alert trigger */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                onClick={() => setShowAlertModal(true)}
                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center space-x-1.5 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notify me on Price Drop</span>
              </button>
            </div>

            {/* Trust promises */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% Genuine Authorized Institute Key</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Express Courier Book Dispatch in 24-48 Hrs</span>
              </div>
              <div className="flex items-center space-x-2">
                <Headphones className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Official Faculty Telegram Doubt Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRICE DROP ALERT MODAL */}
      <Modal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        title="Set Price Drop Alert"
        description={`Receive an email alert when ${course.courseName} drops below your target price.`}
      >
        <form onSubmit={handleCreateAlert} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Target Alert Price (₹)</label>
            <input
              type="number"
              required
              value={alertTargetPrice}
              onChange={e => setAlertTargetPrice(Number(e.target.value))}
              className="w-full bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Your Notification Email</label>
            <input
              type="email"
              required
              value={alertEmail}
              onChange={e => setAlertEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900"
            />
          </div>

          {alertSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold">
              ✓ Alert set successfully! You will be notified instantly.
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" type="button" onClick={() => setShowAlertModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Save Alert
            </Button>
          </div>
        </form>
      </Modal>

      {/* WRITE REVIEW MODAL */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title="Write a Course Review"
        description={`Share your honest review of ${course.courseName} by ${course.facultyName}.`}
      >
        <form onSubmit={handleCreateReview} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Your Rating</label>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Review Headline</label>
            <input
              type="text"
              required
              placeholder="e.g. Excellent conceptual clarity and great question bank"
              value={reviewTitle}
              onChange={e => setReviewTitle(e.target.value)}
              className="w-full bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Your Experience & Feedback</label>
            <textarea
              required
              rows={4}
              placeholder="Describe what helped you most in this course..."
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              className="w-full bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900"
            />
          </div>

          {reviewSubmitted && (
            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold">
              ✓ Review submitted and verified! Thank you for helping fellow CA aspirants.
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" type="button" onClick={() => setShowReviewModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit">
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 px-4 flex items-center justify-between gap-3 shadow-2xl">
        <div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-black text-slate-900">
              ₹{course.partnerPrice.toLocaleString('en-IN')}
            </span>
            {course.mrp > course.partnerPrice && (
              <span className="text-xs text-slate-400 line-through">
                ₹{course.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold text-emerald-700">Save ₹{savings.toLocaleString('en-IN')}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleAddToCart}
            className={isAddedToCart ? 'bg-emerald-50 text-emerald-700' : ''}
          >
            {isAddedToCart ? 'Added' : 'Cart'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleBuyNow}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
};
