import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  MonitorPlay,
  Eye,
  Clock,
  ShieldCheck,
  Truck,
  Sparkles,
  Share2,
  Heart,
  Scale,
  CheckCircle2,
  Star,
  Download,
  HelpCircle,
  Laptop,
  Check,
  ChevronRight,
  Layers,
  Award,
  Users,
  MessageCircle,
  Tag,
  Info,
  ExternalLink
} from 'lucide-react';
import { PageView, Combo, CourseMode } from '../types';
import { DataService } from '../services/dataService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { LevelBadge, DiscountBadge, ProductBadge, AvailabilityBadge, BestForPill } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { Modal } from '../components/ui/Modal';
import { ComboCard } from '../components/ComboCard';
import { CourseCard } from '../components/CourseCard';

interface ComboDetailsPageProps {
  comboId: string;
  onNavigate: (page: PageView, params?: any) => void;
}

export const ComboDetailsPage: React.FC<ComboDetailsPageProps> = ({ comboId, onNavigate }) => {
  const { addItem } = useCart();
  const { user } = useAuth();
  const studentId = user?.uid || 'std_demo_1';

  const [combo, setCombo] = useState<Combo | null>(null);
  const [selectedMode, setSelectedMode] = useState<CourseMode>('Google Drive');
  const [selectedValidity, setSelectedValidity] = useState<string>('12 Months');
  const [selectedViews, setSelectedViews] = useState<string>('1.8 Views');
  const [activeTab, setActiveTab] = useState<string>('included-courses');
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isInCompare, setIsInCompare] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: user?.displayName || '',
    phone: '',
    email: user?.email || '',
    query: 'I want to inquire about batch start dates, physical book dispatch, and system compatibility for this combo package.',
  });

  useEffect(() => {
    const found = DataService.getComboById(comboId);
    if (found) {
      setCombo(found);
      setSelectedMode(found.mode || 'Google Drive');
      setSelectedValidity(found.validity || '12 Months');
      setSelectedViews(found.views || '1.8 Views');
      setIsInWishlist(DataService.isInWishlist(found.comboId, studentId));
      setIsInCompare(DataService.isInCompare(found.comboId));
    }
  }, [comboId, studentId]);

  if (!combo) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <Layers className="w-12 h-12 text-zinc-400 mx-auto" />
        <h2 className="text-2xl font-serif font-bold text-zinc-900">Combo Package Not Found</h2>
        <p className="text-xs text-zinc-500">The combo package you are looking for does not exist or has been retired.</p>
        <Button variant="primary" onClick={() => onNavigate('combos')}>
          Browse Available Combos
        </Button>
      </div>
    );
  }

  const isAvailable = !combo.availability || combo.availability === 'Available';
  const isComingSoon = combo.availability === 'Coming Soon';
  const isOutOfStock = combo.availability === 'Out of Stock' || combo.availability === 'Temporarily Unavailable';

  const savings = Math.max(0, combo.mrp - combo.partnerPrice);
  const discountPercent = combo.discountPercentage || Math.round((savings / (combo.mrp || 1)) * 100);

  const handleToggleWishlist = () => {
    const newState = DataService.toggleWishlist(combo.comboId, 'combo', studentId);
    setIsInWishlist(newState);
  };

  const handleToggleCompare = () => {
    if (isInCompare) {
      DataService.removeFromCompare(combo.comboId);
      setIsInCompare(false);
    } else {
      DataService.addToCompare(combo.comboId);
      setIsInCompare(true);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(combo, 'combo', selectedMode, combo.attempt, selectedValidity, selectedViews);
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 2500);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    onNavigate('checkout', {
      singleItem: {
        ...combo,
        mode: selectedMode,
        validity: selectedValidity,
        views: selectedViews
      },
      itemType: 'combo'
    });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      setInquiryModalOpen(false);
    }, 2000);
  };

  const otherCombos = DataService.getCombos()
    .filter(c => c.comboId !== combo.comboId && c.active)
    .slice(0, 2);

  const allCourses = DataService.getCourses();
  const relatedCourses = allCourses
    .filter(c => combo.subjects.some(s => s.toLowerCase().includes(c.subject.toLowerCase()) || c.subject.toLowerCase().includes(s.toLowerCase())))
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 pb-3 border-b border-zinc-200">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onNavigate('home')}
            className="hover:text-zinc-900 transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
          <button
            onClick={() => onNavigate('combos')}
            className="hover:text-zinc-900 transition-colors cursor-pointer"
          >
            Combos
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
          <span className="text-zinc-900 font-medium truncate max-w-xs">{combo.comboName}</span>
        </div>

        <button
          onClick={() => onNavigate('combos')}
          className="inline-flex items-center space-x-1 font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>All Combos</span>
        </button>
      </div>

      {/* Main Grid: Left Details & Right Sticky Action Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Overview, Included Subjects, Tabs */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header Banner Box */}
          <div className="bg-zinc-900 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-md">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <LevelBadge level={combo.level} size="md" />
                <span className="bg-zinc-800 text-zinc-200 text-xs font-semibold px-2.5 py-1 rounded-lg border border-zinc-700 flex items-center">
                  <Layers className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  MEGA COMBO BUNDLE
                </span>
                {combo.availability && combo.availability !== 'Available' && (
                  <AvailabilityBadge availability={combo.availability} />
                )}
                {combo.badges && combo.badges.map((b) => (
                  <ProductBadge key={`${combo.comboId}-badge-${b}`} badge={b} size="md" />
                ))}
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                {combo.comboName}
              </h1>

              {/* Best For Highlight */}
              {combo.bestFor && combo.bestFor.length > 0 && (
                <div className="pt-0.5">
                  <BestForPill text={combo.bestFor[0]} />
                </div>
              )}

              {/* Faculty Strip */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-zinc-300 pt-2 border-t border-zinc-800">
                <div>
                  Faculty Mentors: <strong className="text-white">{combo.facultyName}</strong>
                </div>
                <div className="flex items-center space-x-1 text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{combo.averageRating || 4.9}</span>
                  <span className="text-zinc-400 font-normal">({combo.reviewsCount || 86} reviews)</span>
                </div>
                <div className="flex items-center space-x-1 text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>100% Authorized Genuine Serial Keys</span>
                </div>
              </div>
            </div>

            {/* Included Subjects Strip */}
            <div className="mt-6 pt-5 border-t border-zinc-800">
              <span className="text-xs uppercase font-bold tracking-wider text-zinc-400 block mb-3">
                Bundled Subjects ({combo.subjects.length} Full Batches Included):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {combo.subjects.map((sub) => (
                  <div
                    key={`${combo.comboId}-sub-${sub}`}
                    className="bg-zinc-800/80 border border-zinc-700/80 rounded-xl p-3 flex items-center space-x-3 text-xs font-medium text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">{sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Value Highlights Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-xs">
              <span className="text-[11px] font-medium text-zinc-500 block">Combined MRP</span>
              <span className="text-base font-bold text-zinc-400 line-through font-sans">
                ₹{combo.mrp.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-xs">
              <span className="text-[11px] font-medium text-zinc-500 block">Bundle Savings</span>
              <span className="text-base font-bold text-emerald-600 font-sans">
                Save ₹{savings.toLocaleString('en-IN')} ({discountPercent}%)
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-xs">
              <span className="text-[11px] font-medium text-zinc-500 block">Target Attempt</span>
              <span className="text-xs font-semibold text-zinc-900 truncate block mt-0.5">
                {combo.attempt}
              </span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-xs">
              <span className="text-[11px] font-medium text-zinc-500 block">Study Material</span>
              <span className="text-xs font-semibold text-zinc-900 truncate block mt-0.5">
                Hardcopy Books Courier
              </span>
            </div>
          </div>

          {/* Tags */}
          {combo.tags && combo.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 bg-white p-3.5 rounded-xl border border-zinc-200 items-center">
              <Tag className="w-3.5 h-3.5 text-zinc-400 mr-1" />
              <span className="text-xs font-medium text-zinc-500 mr-2">Tags:</span>
              {combo.tags.map((t) => (
                <span key={`${combo.comboId}-tag-${t}`} className="text-xs bg-zinc-100 text-zinc-700 px-2.5 py-0.5 rounded-full font-medium border border-zinc-200">
                  #{t}
                </span>
              ))}
            </div>
          )}

          {/* Detailed Tabs Component */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
            <Tabs defaultValue="included-courses" value={activeTab} onValueChange={setActiveTab}>
              <div className="border-b border-zinc-200 px-6 pt-4 bg-zinc-50">
                <TabsList className="bg-transparent p-0 space-x-2 sm:space-x-6 overflow-x-auto flex">
                  <TabsTrigger
                    value="included-courses"
                    className="pb-3 border-b-2 border-transparent data-[state=active]:border-zinc-950 data-[state=active]:text-zinc-950 rounded-none font-semibold text-xs text-zinc-500"
                  >
                    Included Courses & Syllabus
                  </TabsTrigger>
                  <TabsTrigger
                    value="books-delivery"
                    className="pb-3 border-b-2 border-transparent data-[state=active]:border-zinc-950 data-[state=active]:text-zinc-950 rounded-none font-semibold text-xs text-zinc-500"
                  >
                    Books & Delivery
                  </TabsTrigger>
                  <TabsTrigger
                    value="system-requirements"
                    className="pb-3 border-b-2 border-transparent data-[state=active]:border-zinc-950 data-[state=active]:text-zinc-950 rounded-none font-semibold text-xs text-zinc-500"
                  >
                    System Compatibility
                  </TabsTrigger>
                  <TabsTrigger
                    value="faculty-profiles"
                    className="pb-3 border-b-2 border-transparent data-[state=active]:border-zinc-950 data-[state=active]:text-zinc-950 rounded-none font-semibold text-xs text-zinc-500"
                  >
                    Faculty Panel
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="p-6">
                <TabsContent value="included-courses" className="space-y-6 mt-0">
                  <div className="space-y-4">
                    <h3 className="text-base font-serif font-bold text-zinc-900">
                      Comprehensive Multi-Subject Course Breakdown
                    </h3>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {combo.description || 'This premium CA combo bundle integrates individual full-length batches taught by India\'s top ranker-producing faculties. You receive separate software licenses and video drives for each course, ensuring maximum playback speed and independent revision flexibility.'}
                    </p>

                    <div className="space-y-3 pt-2">
                      {combo.includedCourses.map((cName, i) => (
                        <div
                          key={`${combo.comboId}-course-${cName}`}
                          className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="w-5 h-5 rounded-full bg-zinc-900 text-white text-[11px] font-bold flex items-center justify-center">
                                {i + 1}
                              </span>
                              <span className="font-serif font-bold text-sm text-zinc-900">{cName}</span>
                            </div>
                            <p className="text-xs text-zinc-500 pl-7">
                              Subject: {combo.subjects[i] || 'CA Core Paper'} • Full Regular Batch with latest ICAI Study Material updates.
                            </p>
                          </div>

                          <div className="flex items-center space-x-2 pl-7 sm:pl-0">
                            <span className="text-xs font-semibold text-zinc-700 bg-white px-2.5 py-1 rounded-lg border border-zinc-200">
                              Included in Bundle
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="books-delivery" className="space-y-6 mt-0">
                  <div className="space-y-4">
                    <h3 className="text-base font-serif font-bold text-zinc-900 flex items-center">
                      <Truck className="w-4 h-4 mr-2 text-zinc-700" />
                      Physical Hardcopy Books & Dispatch Info
                    </h3>
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      {combo.booksIncluded || 'Complete set of printed multi-color concept books, ICAI past-paper question compilers, summary chart digests, and solution manuals shipped directly to your residential address by express courier.'}
                    </p>

                    <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 space-y-3 text-xs">
                      <div className="flex items-start space-x-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-zinc-900">Courier Dispatch:</strong> Dispatched within 24 to 48 working hours via DTDC, Bluedart, or India Post Speed Post.
                        </div>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-zinc-900">Tracking Code:</strong> Real-time tracking number and courier link sent automatically via SMS, WhatsApp, and email.
                        </div>
                      </div>
                      <div className="flex items-start space-x-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-zinc-900">Free Replacement:</strong> Any transit book damage is replaced free of cost within 7 days of delivery.
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="system-requirements" className="space-y-6 mt-0">
                  <div className="space-y-4">
                    <h3 className="text-base font-serif font-bold text-zinc-900 flex items-center">
                      <Laptop className="w-4 h-4 mr-2 text-zinc-700" />
                      Technical & Device Compatibility Matrix
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2">
                        <h4 className="font-bold text-zinc-900 flex items-center">
                          <Laptop className="w-3.5 h-3.5 mr-1 text-zinc-700" />
                          Windows PC / Laptop
                        </h4>
                        <ul className="space-y-1.5 text-zinc-600">
                          <li>• OS: Windows 8.1, 10, 11 (64-bit)</li>
                          <li>• Processor: Core i3 2.0 GHz or higher (Intel/AMD)</li>
                          <li>• RAM: 4 GB Minimum (8 GB Recommended)</li>
                          <li>• Graphics: Minimum 1 GB integrated</li>
                        </ul>
                      </div>

                      <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2">
                        <h4 className="font-bold text-zinc-900 flex items-center">
                          <MonitorPlay className="w-3.5 h-3.5 mr-1 text-zinc-700" />
                          Android Smartphone / Tablet
                        </h4>
                        <ul className="space-y-1.5 text-zinc-600">
                          <li>• OS: Android 8.0 Oreo or higher</li>
                          <li>• RAM: 3 GB Minimum RAM</li>
                          <li>• Rooted devices are NOT supported</li>
                          <li>• Screen casting / mirroring is disabled for security</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="faculty-profiles" className="space-y-6 mt-0">
                  <div className="space-y-4">
                    <h3 className="text-base font-serif font-bold text-zinc-900 flex items-center">
                      <Award className="w-4 h-4 mr-2 text-zinc-700" />
                      Meet the Faculty Panel
                    </h3>
                    <p className="text-xs text-zinc-600">
                      You are learning directly from India’s foremost chartered accountancy mentors:
                    </p>

                    <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 space-y-2 text-xs">
                      <strong className="text-zinc-900 block font-serif text-sm">{combo.facultyName}</strong>
                      <p className="text-zinc-600">
                        Over 25+ combined years of mentoring All India Rankers with systematic question solving, real-world case discussions, and ICAI exam presentation techniques.
                      </p>
                      <button
                        onClick={() => onNavigate('faculty')}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-zinc-900 hover:underline pt-1 cursor-pointer"
                      >
                        <span>View Faculty Directory</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

        {/* Right 4 Cols: Sticky Pricing & Action Configurator */}
        <div className="lg:col-span-4 space-y-6 sticky top-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-md space-y-6">
            {/* Price Box */}
            <div className="border-b border-zinc-100 pb-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Partner Bundle Pricing
                </span>
                <span className="bg-emerald-50 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded border border-emerald-200">
                  Save ₹{savings.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-baseline space-x-3">
                <span className="text-3xl font-bold text-zinc-950 font-sans">
                  ₹{combo.partnerPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-zinc-400 line-through font-sans">
                  ₹{combo.mrp.toLocaleString('en-IN')}
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  ({discountPercent}% OFF)
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Inclusive of all taxes + Physical books delivery across India.
              </p>
            </div>

            {/* Configurator Form */}
            <div className="space-y-4 text-xs">
              {/* Delivery Mode */}
              <div className="space-y-1.5">
                <label className="font-semibold text-zinc-900 block">Delivery Format</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Google Drive', 'Pendrive'] as CourseMode[]).map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSelectedMode(mode)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                        selectedMode === mode
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Validity */}
              <div className="space-y-1.5">
                <label className="font-semibold text-zinc-900 block">Validity Option</label>
                <div className="grid grid-cols-3 gap-2">
                  {['6 Months', '12 Months', 'Till Exam'].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSelectedValidity(val)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                        selectedValidity === val
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              {/* Views */}
              <div className="space-y-1.5">
                <label className="font-semibold text-zinc-900 block">Views Rate</label>
                <div className="grid grid-cols-3 gap-2">
                  {['1.5 Views', '1.8 Views', '2.0 Views'].map(v => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedViews(v)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                        selectedViews === v
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="py-3 text-sm font-semibold uppercase tracking-wider"
              >
                {isComingSoon ? 'Pre-Order Bundle' : isOutOfStock ? 'Currently Unavailable' : 'Buy Bundle Now'}
              </Button>

              <Button
                variant="secondary"
                size="lg"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`py-3 text-sm font-semibold ${
                  isAddedToCart ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : ''
                }`}
              >
                {isAddedToCart ? 'Added to Cart ✓' : 'Add to Cart'}
              </Button>
            </div>

            {/* Utility Actions (Compare, Wishlist, Ask Counselor) */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
              <button
                onClick={handleToggleWishlist}
                className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center space-x-1.5 cursor-pointer transition-colors ${
                  isInWishlist
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-rose-600 text-rose-600' : ''}`} />
                <span>{isInWishlist ? 'Saved' : 'Wishlist'}</span>
              </button>

              <button
                onClick={handleToggleCompare}
                className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center space-x-1.5 cursor-pointer transition-colors ${
                  isInCompare
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{isInCompare ? 'In Compare' : 'Compare'}</span>
              </button>
            </div>

            {/* Ask Counselor button */}
            <button
              onClick={() => setInquiryModalOpen(true)}
              className="w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-zinc-600" />
              <span>Talk to CA Counselor / Query</span>
            </button>

            {/* Trust Assurances */}
            <div className="bg-zinc-50 rounded-xl p-3.5 border border-zinc-200 space-y-2 text-[11px] text-zinc-600">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Direct Academy Warranty & Tech Support</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Zero Shipping Fee on All Physical Book Sets</span>
              </div>
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant Serial Key Delivery via Email</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alternative Combos Section */}
      {otherCombos.length > 0 && (
        <div className="pt-8 border-t border-zinc-200 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-serif font-bold text-zinc-900">
                Other Popular CA Combos
              </h2>
              <p className="text-xs text-zinc-500">Explore alternative faculty combinations and group bundles</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('combos')}>
              View All Combos
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {otherCombos.map(oc => (
              <ComboCard
                key={oc.comboId}
                combo={oc}
                onViewDetails={id => onNavigate('combo-details', { comboId: id })}
                onBuyNow={cb => onNavigate('checkout', { singleItem: cb, itemType: 'combo' })}
              />
            ))}
          </div>
        </div>
      )}

      {/* Related Single Courses */}
      {relatedCourses.length > 0 && (
        <div className="pt-6 border-t border-zinc-200 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-serif font-bold text-zinc-900">
                Prefer Individual Single Subjects?
              </h2>
              <p className="text-xs text-zinc-500">Enroll in individual subjects standalone if you don't need both</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNavigate('all-courses')}>
              View All Courses
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedCourses.map(rc => (
              <CourseCard
                key={rc.courseId}
                course={rc}
                onViewDetails={id => onNavigate('course-details', { courseId: id })}
                onBuyNow={c => onNavigate('checkout', { singleItem: c, itemType: 'course' })}
              />
            ))}
          </div>
        </div>
      )}

      {/* Counselor Inquiry Modal */}
      <Modal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        title="Consult Course Counselor"
      >
        <div className="space-y-4 text-xs">
          <p className="text-zinc-600">
            Have questions regarding batch schedules, book deliveries, or which faculty fits your learning style best? Fill in your details and an academic mentor will assist you within 15 minutes.
          </p>

          {inquirySent ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="font-serif font-bold text-sm text-emerald-900">Inquiry Received!</h4>
              <p className="text-emerald-700">A CA Counselor will connect with you on WhatsApp/Phone shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={inquiryForm.name}
                  onChange={e => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">Mobile / WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={inquiryForm.phone}
                  onChange={e => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  placeholder="e.g. +91 9876543210"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">Email Address</label>
                <input
                  type="email"
                  value={inquiryForm.email}
                  onChange={e => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  placeholder="e.g. rahul@example.com"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">Your Query / Question</label>
                <textarea
                  rows={3}
                  value={inquiryForm.query}
                  onChange={e => setInquiryForm({ ...inquiryForm, query: e.target.value })}
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-zinc-800"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-zinc-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setInquiryModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Submit Inquiry
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
};
