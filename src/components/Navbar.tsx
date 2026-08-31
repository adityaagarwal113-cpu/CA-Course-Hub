import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  User, 
  ShieldCheck, 
  BookOpen, 
  Layers, 
  Users, 
  Truck, 
  LayoutDashboard, 
  Menu, 
  X, 
  Sparkles,
  ArrowRight,
  GraduationCap,
  Bell,
  Building2,
  CheckCircle2,
  FileText,
  Heart,
  Scale,
  Tag,
  Gift,
  Star,
  Sliders,
  Settings,
  BarChart3,
  UploadCloud,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { PageView, CALevel, Course, Combo, Faculty, AppNotification } from '../types';
import { DataService } from '../services/dataService';
import { NotificationService, subscribeToNotifications } from '../services/notificationService';
import { AnnouncementBar } from './AnnouncementBar';
import { CategoryNav } from './CategoryNav';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView, params?: any) => void;
  selectedLevel: CALevel | 'All';
  onSelectLevel: (level: CALevel | 'All') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  selectedLevel,
  onSelectLevel,
}) => {
  const { user, role, isAdmin, isProvider, toggleRole, switchRole, logout } = useAuth();
  const { itemCount, cartNotification, dismissNotification } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [compareCount, setCompareCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const adminRef = useRef<HTMLDivElement>(null);

  const loadCounts = () => {
    setCompareCount(DataService.getCompareCount());
    setWishlistCount(DataService.getWishlistCount(user?.uid || 'std_demo_1'));
  };

  const loadNotifications = () => {
    if (user?.uid || user?.email) {
      setNotifications(NotificationService.getNotificationsForUser(user.uid || user.email));
    } else {
      setNotifications(NotificationService.getNotificationsForUser('std_demo_1'));
    }
  };

  useEffect(() => {
    loadCounts();
    loadNotifications();
    const unsubData = DataService.subscribeToData?.(loadCounts);
    const unsubNotif = subscribeToNotifications(loadNotifications);
    return () => {
      if (unsubData) unsubData();
      if (unsubNotif) unsubNotif();
    };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Search Results preview
  const [searchResults, setSearchResults] = useState<{
    courses: Course[];
    combos: Combo[];
    faculties: Faculty[];
  }>({ courses: [], combos: [], faculties: [] });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (adminRef.current && !adminRef.current.contains(event.target as Node)) {
        setAdminDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ courses: [], combos: [], faculties: [] });
      setIsSearchOpen(false);
      return;
    }

    const q = searchQuery.toLowerCase();
    const courses = DataService.getCourses().filter(
      c =>
        c.courseName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.facultyName.toLowerCase().includes(q)
    ).slice(0, 4);

    const combos = DataService.getCombos().filter(
      cb =>
        cb.comboName.toLowerCase().includes(q) ||
        cb.subjects.some(s => s.toLowerCase().includes(q)) ||
        cb.facultyName.toLowerCase().includes(q)
    ).slice(0, 3);

    const faculties = DataService.getFaculties().filter(
      f =>
        f.facultyName.toLowerCase().includes(q) ||
        f.subjects.some(s => s.toLowerCase().includes(q))
    ).slice(0, 3);

    setSearchResults({ courses, combos, faculties });
    setIsSearchOpen(true);
  }, [searchQuery]);

  const handleSearchResultClick = (type: 'course' | 'combo' | 'faculty', item: any) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    if (type === 'course') {
      onNavigate('course-details', { courseId: item.courseId });
    } else if (type === 'combo') {
      onNavigate('combos', { highlightComboId: item.comboId });
    } else {
      onNavigate('faculty-profile', { facultyId: item.facultyId });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      onNavigate('all-courses', { search: searchQuery });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FDFCFB]/95 backdrop-blur-md border-b border-zinc-200">
      {/* Top Announcements Dynamic Bar */}
      <AnnouncementBar onNavigate={onNavigate} />

      {/* Top Banner / Trust Header */}
      <div className="bg-[#1A1A1A] text-zinc-300 text-xs py-1.5 px-4 hidden md:block border-b border-zinc-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-emerald-400 font-medium tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Authorized Partner Marketplace
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-zinc-400">Direct Faculty LMS Provisioning & Doorstep Study Material Dispatch</span>
          </div>
          <div className="flex items-center space-x-3 text-zinc-300">
            <button
              onClick={() => onNavigate('order-tracking')}
              className="hover:text-white flex items-center transition-colors cursor-pointer text-xs"
            >
              <Truck className="w-3.5 h-3.5 mr-1 text-zinc-400" />
              Track Order
            </button>
            <span className="text-zinc-700">•</span>
            
            {/* Direct Persona switcher for demonstration */}
            <div className="flex items-center gap-1 bg-zinc-800 p-0.5 rounded-lg border border-zinc-700">
              <span className="text-[10px] text-zinc-400 font-semibold px-1">Role:</span>
              <button
                onClick={() => switchRole('student')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  role === 'student' ? 'bg-amber-400 text-zinc-950 font-bold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => switchRole('provider', 'prov_vsmart')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  role === 'provider' ? 'bg-blue-400 text-zinc-950 font-bold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                Provider
              </button>
              <button
                onClick={() => switchRole('admin')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  role === 'admin' ? 'bg-rose-400 text-zinc-950 font-bold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cart Feedback Toast Banner */}
      {cartNotification && (
        <div className="bg-zinc-900 text-white text-xs py-2 px-4 border-b border-zinc-800 animate-in fade-in slide-in-from-top-1">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-medium">{cartNotification}</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => onNavigate('cart')}
                className="underline font-bold hover:text-emerald-300 cursor-pointer"
              >
                View Cart & Checkout →
              </button>
              <button
                onClick={dismissNotification}
                className="text-zinc-400 hover:text-white cursor-pointer ml-2"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-5">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center space-x-3 text-left group cursor-pointer focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] flex items-center justify-center text-white border border-zinc-800 shadow-sm group-hover:scale-105 transition-transform">
                <span className="font-serif text-xl italic font-bold">C</span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-serif font-bold text-xl tracking-tight text-zinc-900">
                    CA Course Hub
                  </span>
                  <span className="bg-zinc-100 text-zinc-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-zinc-200 tracking-wider uppercase">
                    PARTNER
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 font-sans tracking-wide hidden sm:block">
                  Authorized Faculty Marketplace
                </p>
              </div>
            </button>

            {/* Level Quick Badges for Desktop */}
            <div className="hidden xl:flex items-center bg-zinc-100/80 p-1 rounded-xl border border-zinc-200">
              {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => {
                    onSelectLevel(lvl);
                    if (currentPage !== 'all-courses') {
                      onNavigate('all-courses', { level: lvl === 'All' ? undefined : lvl });
                    }
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-white text-zinc-900 shadow-xs font-bold'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar with Live Autocomplete */}
          <div className="hidden md:flex flex-1 max-w-sm lg:max-w-md mx-4 relative" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchQuery.trim()) setIsSearchOpen(true);
                }}
                placeholder="Search subject, faculty, code (e.g. FR, Singhal)..."
                className="w-full bg-white hover:bg-zinc-50 focus:bg-white text-zinc-900 pl-9 pr-9 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 text-xs transition-all outline-none"
              />
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                  }}
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Dropdown Live Results */}
            {isSearchOpen && (
              <div className="absolute left-0 right-0 top-11 bg-white rounded-xl shadow-xl border border-zinc-200 overflow-hidden z-50 p-2 max-h-96 overflow-y-auto">
                {searchResults.courses.length === 0 &&
                searchResults.combos.length === 0 &&
                searchResults.faculties.length === 0 ? (
                  <div className="py-6 text-center text-xs text-zinc-500 font-sans">
                    No results found for &ldquo;{searchQuery}&rdquo;. Press Enter to view all catalogue items.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {searchResults.courses.length > 0 && (
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 py-1 flex items-center">
                          <BookOpen className="w-3 h-3 mr-1 text-zinc-600" />
                          Individual Courses
                        </div>
                        {searchResults.courses.map(c => (
                          <button
                            key={c.courseId}
                            onClick={() => handleSearchResultClick('course', c)}
                            className="w-full text-left px-2.5 py-2 hover:bg-zinc-50 rounded-lg flex items-center justify-between group transition-colors cursor-pointer"
                          >
                            <div className="truncate pr-2">
                              <p className="text-xs font-semibold text-zinc-800 group-hover:text-zinc-950 truncate">
                                {c.courseName}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {c.facultyName} • <span className="font-medium text-zinc-700">{c.level}</span>
                              </p>
                            </div>
                            <div className="text-right whitespace-nowrap">
                              <span className="text-xs font-bold text-zinc-900">₹{c.partnerPrice.toLocaleString('en-IN')}</span>
                              <span className="text-[10px] text-emerald-700 block">Save ₹{c.discountAmount.toLocaleString('en-IN')}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.combos.length > 0 && (
                      <div className="border-t border-zinc-100 pt-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 py-1 flex items-center">
                          <Layers className="w-3 h-3 mr-1 text-zinc-600" />
                          Combos & Bundles
                        </div>
                        {searchResults.combos.map(cb => (
                          <button
                            key={cb.comboId}
                            onClick={() => handleSearchResultClick('combo', cb)}
                            className="w-full text-left px-2.5 py-2 hover:bg-zinc-50 rounded-lg flex items-center justify-between group transition-colors cursor-pointer"
                          >
                            <div className="truncate pr-2">
                              <p className="text-xs font-semibold text-zinc-800 group-hover:text-zinc-950 truncate">
                                {cb.comboName}
                              </p>
                              <p className="text-[11px] text-zinc-500">{cb.facultyName}</p>
                            </div>
                            <div className="text-right whitespace-nowrap">
                              <span className="text-xs font-bold text-zinc-900">₹{cb.partnerPrice.toLocaleString('en-IN')}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.faculties.length > 0 && (
                      <div className="border-t border-zinc-100 pt-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 py-1 flex items-center">
                          <Users className="w-3 h-3 mr-1 text-zinc-600" />
                          Faculty Mentors
                        </div>
                        {searchResults.faculties.map(f => (
                          <button
                            key={f.facultyId}
                            onClick={() => handleSearchResultClick('faculty', f)}
                            className="w-full text-left px-2.5 py-1.5 hover:bg-zinc-50 rounded-lg flex items-center space-x-2.5 group transition-colors cursor-pointer"
                          >
                            <img src={f.imageUrl} alt={f.facultyName} className="w-7 h-7 rounded-full object-cover" />
                            <div className="truncate">
                              <p className="text-xs font-semibold text-zinc-800 group-hover:text-zinc-950 truncate">{f.facultyName}</p>
                              <p className="text-[10px] text-zinc-500 truncate">{f.subjects.join(', ')}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Navigation Icons & Dropdowns */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            {/* Nav Links */}
            <nav className="hidden lg:flex items-center space-x-1 font-medium text-xs text-zinc-700">
              <button
                onClick={() => onNavigate('all-courses')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentPage === 'all-courses' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                All Courses
              </button>
              <button
                onClick={() => onNavigate('combos')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5 ${
                  currentPage === 'combos' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                <span>Combos</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                  currentPage === 'combos' ? 'bg-zinc-800 text-emerald-300' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  Save 35%
                </span>
              </button>
              <button
                onClick={() => onNavigate('offers')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 ${
                  currentPage === 'offers' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                <Tag className="w-3 h-3 text-rose-500" />
                <span>Offers</span>
              </button>
              <button
                onClick={() => onNavigate('updates')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentPage === 'updates' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                Updates
              </button>
              <button
                onClick={() => onNavigate('resources')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentPage === 'resources' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                Resources
              </button>
              <button
                onClick={() => onNavigate('faculty')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  currentPage === 'faculty' ? 'bg-zinc-900 text-white font-semibold' : 'hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                Faculties
              </button>
            </nav>

            {/* Compare Shortcut */}
            <button
              onClick={() => onNavigate('compare')}
              className={`relative p-2 rounded-xl transition-all cursor-pointer ${
                currentPage === 'compare'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-700 hover:text-indigo-600 hover:bg-indigo-50'
              }`}
              title="Compare Courses"
            >
              <Scale className="w-4.5 h-4.5" />
              {compareCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white font-bold text-[10px] min-w-[18px] h-4.5 px-1 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {compareCount}
                </span>
              )}
            </button>

            {/* Wishlist Shortcut */}
            <button
              onClick={() => onNavigate('wishlist')}
              className={`relative p-2 rounded-xl transition-all cursor-pointer ${
                currentPage === 'wishlist'
                  ? 'bg-rose-500 text-white'
                  : 'text-zinc-700 hover:text-rose-600 hover:bg-rose-50'
              }`}
              title="Saved Wishlist"
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] min-w-[18px] h-4.5 px-1 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon with badge */}
            <button
              onClick={() => onNavigate('cart')}
              className={`relative p-2 rounded-xl transition-all cursor-pointer ${
                currentPage === 'cart'
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100'
              }`}
              title="View Cart"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-zinc-900 text-white font-bold text-[10px] min-w-[18px] h-4.5 px-1 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 rounded-xl transition-all cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-zinc-200 py-3 z-50 animate-in fade-in-50">
                  <div className="px-4 pb-2 border-b border-zinc-100 flex items-center justify-between">
                    <h4 className="font-bold text-xs text-zinc-900">Notifications</h4>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => {
                          NotificationService.markAllAsRead(user?.email || 'student@example.com');
                          loadNotifications();
                        }}
                        className="text-[10px] font-semibold text-amber-700 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-zinc-100">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-zinc-400">No new notifications.</div>
                    ) : (
                      notifications.slice(0, 6).map(n => (
                        <div key={n.notificationId} className={`p-3 text-xs ${!n.read ? 'bg-amber-50/50' : ''}`}>
                          <p className="font-semibold text-zinc-900">{n.title}</p>
                          <p className="text-[11px] text-zinc-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Provider portal shortcut if provider */}
            {isProvider && (
              <button
                onClick={() => onNavigate('provider-dashboard')}
                className="hidden sm:flex items-center space-x-1 px-3 py-1.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-blue-700" />
                <span>Provider Hub</span>
              </button>
            )}

            {/* Admin Management Dropdown Suite if admin */}
            {isAdmin && (
              <div className="relative" ref={adminRef}>
                <button
                  onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
                  className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 text-rose-900 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-rose-700" />
                  <span>Admin Suite</span>
                </button>

                {adminDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 text-xs">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-700 border-b border-slate-100">
                      Marketplace Admin Suite
                    </div>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-dashboard'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-500" />
                      <span>Admin Overview & Orders</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-homepage'); }}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 flex items-center gap-2 text-blue-700 font-semibold"
                    >
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <span>Homepage CMS Builder</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-updates'); }}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50 flex items-center gap-2 text-blue-700"
                    >
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Content: Latest Updates</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-resources'); }}
                      className="w-full text-left px-3 py-2 hover:bg-indigo-50 flex items-center gap-2 text-indigo-700"
                    >
                      <BookOpen className="w-4 h-4 text-indigo-600" />
                      <span>Content: Study Guides</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-offers'); }}
                      className="w-full text-left px-3 py-2 hover:bg-rose-50 flex items-center gap-2 text-rose-700"
                    >
                      <Tag className="w-4 h-4 text-rose-600" />
                      <span>Marketing: Promo Offers</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-faqs'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <HelpCircle className="w-4 h-4 text-slate-600" />
                      <span>FAQ Management</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('manage-reviews'); }}
                      className="w-full text-left px-3 py-2 hover:bg-amber-50 flex items-center gap-2 text-amber-800"
                    >
                      <Star className="w-4 h-4 text-amber-500" />
                      <span>Reviews & Testimonials</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-media'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <UploadCloud className="w-4 h-4 text-indigo-600" />
                      <span>Media Asset Library</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-seo'); }}
                      className="w-full text-left px-3 py-2 hover:bg-purple-50 flex items-center gap-2 text-purple-800"
                    >
                      <Scale className="w-4 h-4 text-purple-600" />
                      <span>SEO & Social Meta Tags</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-analytics'); }}
                      className="w-full text-left px-3 py-2 hover:bg-emerald-50 flex items-center gap-2 text-emerald-800"
                    >
                      <BarChart3 className="w-4 h-4 text-emerald-600" />
                      <span>Analytics & Telemetry</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-integrations'); }}
                      className="w-full text-left px-3 py-2 hover:bg-indigo-50 flex items-center gap-2 text-indigo-700 font-semibold"
                    >
                      <Layers className="w-4 h-4 text-indigo-600" />
                      <span>Provider Data Engine (Feeds)</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-change-review'); }}
                      className="w-full text-left px-3 py-2 hover:bg-amber-50 flex items-center gap-2 text-amber-800"
                    >
                      <Sliders className="w-4 h-4 text-amber-600" />
                      <span>Change Review Queue</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-safety-alerts'); }}
                      className="w-full text-left px-3 py-2 hover:bg-rose-50 flex items-center gap-2 text-rose-800"
                    >
                      <ShieldCheck className="w-4 h-4 text-rose-600" />
                      <span>Catalogue Safety Alerts</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-announcements'); }}
                      className="w-full text-left px-3 py-2 hover:bg-amber-50 flex items-center gap-2 text-amber-800"
                    >
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>Announcements Bar</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-categories'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Layers className="w-4 h-4 text-indigo-600" />
                      <span>Categories & Subjects</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('manage-coupons'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Tag className="w-4 h-4 text-indigo-600" />
                      <span>Coupons & Promos</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('manage-reviews'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Star className="w-4 h-4 text-amber-500" />
                      <span>Review Moderation</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('manage-referrals'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Gift className="w-4 h-4 text-emerald-600" />
                      <span>Referral Program</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('bulk-import'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <UploadCloud className="w-4 h-4 text-indigo-600" />
                      <span>Bulk CSV Import</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('bulk-pricing'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Sliders className="w-4 h-4 text-purple-600" />
                      <span>Bulk Pricing Revision</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-analytics'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <BarChart3 className="w-4 h-4 text-emerald-600" />
                      <span>Revenue Analytics</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-audit-logs'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <ShieldCheck className="w-4 h-4 text-slate-600" />
                      <span>Security Audit Logs</span>
                    </button>
                    <button
                      onClick={() => { setAdminDropdownOpen(false); onNavigate('admin-settings'); }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800"
                    >
                      <Settings className="w-4 h-4 text-slate-600" />
                      <span>Global Settings & UPI</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* User Dropdown */}
            <div className="relative">
              {user ? (
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 p-1.5 pl-2 pr-3 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors cursor-pointer text-xs font-semibold text-zinc-800 border border-zinc-200"
                >
                  <div className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[11px] font-bold">
                    {user.displayName.charAt(0)}
                  </div>
                  <span className="max-w-[100px] truncate hidden sm:inline">{user.displayName.split(' ')[0]}</span>
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('login')}
                  className="flex items-center space-x-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
              )}

              {/* User Dropdown menu */}
              {userDropdownOpen && user && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-zinc-200 py-1.5 z-50 text-xs"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-zinc-100">
                    <p className="font-bold text-zinc-900 truncate">{user.displayName}</p>
                    <p className="text-zinc-500 text-[11px] truncate">{user.email}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 bg-zinc-100 text-zinc-700 font-semibold rounded text-[10px]">
                      Role: {user.role.toUpperCase()}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => onNavigate('student-dashboard')}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-50 text-zinc-700 flex items-center space-x-2"
                    >
                      <User className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Student Dashboard</span>
                    </button>
                    <button
                      onClick={() => onNavigate('wishlist')}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-50 text-zinc-700 flex items-center space-x-2"
                    >
                      <Heart className="w-3.5 h-3.5 text-rose-500" />
                      <span>Saved Wishlist ({wishlistCount})</span>
                    </button>
                    <button
                      onClick={() => onNavigate('compare')}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-50 text-zinc-700 flex items-center space-x-2"
                    >
                      <Scale className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Compare Courses ({compareCount})</span>
                    </button>
                    <button
                      onClick={() => onNavigate('my-orders')}
                      className="w-full text-left px-3 py-2 hover:bg-zinc-50 text-zinc-700 flex items-center space-x-2"
                    >
                      <Truck className="w-3.5 h-3.5 text-zinc-400" />
                      <span>My Orders & Keys</span>
                    </button>
                  </div>

                  <div className="border-t border-zinc-100 pt-1">
                    <button
                      onClick={toggleRole}
                      className="w-full text-left px-3 py-2 text-zinc-900 hover:bg-zinc-100 font-semibold flex items-center justify-between"
                    >
                      <span>Switch to {isAdmin ? 'Student' : 'Admin'}</span>
                      <Sparkles className="w-3 h-3 text-amber-500" />
                    </button>
                    <button
                      onClick={logout}
                      className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Category Navigation Bar */}
      <CategoryNav
        onNavigate={onNavigate}
        selectedLevel={selectedLevel}
        onSelectLevel={onSelectLevel}
      />

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-zinc-200 px-4 pt-3 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top-2">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search course, subject or faculty..."
              className="w-full bg-zinc-50 text-zinc-900 pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs outline-none"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
          </form>

          {/* Level shortcuts */}
          <div className="grid grid-cols-4 gap-1 bg-zinc-100 p-1 rounded-lg text-center text-xs font-semibold">
            {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => {
                  onSelectLevel(lvl);
                  setMobileMenuOpen(false);
                  onNavigate('all-courses', { level: lvl === 'All' ? undefined : lvl });
                }}
                className={`py-1.5 rounded ${
                  selectedLevel === lvl ? 'bg-white text-zinc-900 font-bold shadow-xs' : 'text-zinc-600'
                }`}
              >
                {lvl.replace('CA ', '')}
              </button>
            ))}
          </div>

          <div className="space-y-1 font-medium text-xs text-zinc-800">
            <button
              onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100"
            >
              Home
            </button>
            <button
              onClick={() => { onNavigate('all-courses'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100"
            >
              All Courses
            </button>
            <button
              onClick={() => { onNavigate('combos'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100"
            >
              Combo Packages (Save 35%)
            </button>
            <button
              onClick={() => { onNavigate('faculty'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100"
            >
              Faculties Directory
            </button>
            <button
              onClick={() => { onNavigate('compare'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100 flex items-center justify-between"
            >
              <span>Compare Courses</span>
              {compareCount > 0 && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-full font-bold">{compareCount}</span>}
            </button>
            <button
              onClick={() => { onNavigate('wishlist'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100 flex items-center justify-between"
            >
              <span>Saved Wishlist</span>
              {wishlistCount > 0 && <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full font-bold">{wishlistCount}</span>}
            </button>
            <button
              onClick={() => { onNavigate('order-tracking'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-100 text-zinc-900 font-semibold"
            >
              Track Order
            </button>
          </div>

          <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
            <button
              onClick={() => {
                toggleRole();
                setMobileMenuOpen(false);
              }}
              className="text-xs px-3 py-1.5 bg-zinc-900 text-white rounded-lg font-semibold"
            >
              Switch to {isAdmin ? 'Student' : 'Admin'} Mode
            </button>
            {user ? (
              <button
                onClick={() => {
                  onNavigate('student-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-semibold text-zinc-900"
              >
                Dashboard →
              </button>
            ) : (
              <button
                onClick={() => {
                  onNavigate('login');
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold text-zinc-900"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
