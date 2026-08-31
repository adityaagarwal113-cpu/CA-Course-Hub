import React from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  CheckCircle, 
  HelpCircle, 
  Lock, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { PageView } from '../types';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { toggleRole, isAdmin } = useAuth();

  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800">
      {/* Top Marketplace Assurance Ribbon */}
      <div className="border-b border-slate-800/80 py-8 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-950/60 border border-indigo-700/50 flex items-center justify-center text-indigo-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">100% Authorized Partners</h4>
                <p className="text-xs text-slate-400">Direct license keys & publisher books</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-700/50 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Best Partner Price</h4>
                <p className="text-xs text-slate-400">Save up to 30% on top faculties</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-950/60 border border-purple-700/50 flex items-center justify-center text-purple-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Official LMS Activation</h4>
                <p className="text-xs text-slate-400">Fast track serial key generation</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-700/50 flex items-center justify-center text-amber-400 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-sm">Dedicated CA Student Desk</h4>
                <p className="text-xs text-slate-400">Attempt & mode guidance support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-600/30">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                CA Course<span className="text-indigo-400">Hub</span>
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              CA Course Hub connects CA Foundation, Intermediate, and Final students with authorized lecture packages, combos, and hardcopy study material directly from India’s top faculties at verified partner discount rates.
            </p>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs">
              <span className="text-amber-400 font-bold block mb-1">Phase 1 Architecture Ready</span>
              <p className="text-[11px] text-slate-400">
                Firestore database blueprints and Firebase Authentication schemas are fully structured.
              </p>
            </div>
          </div>

          {/* Student Catalogue */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Student Hub</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('all-courses')} className="hover:text-white transition-colors cursor-pointer">
                  All CA Courses
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('combos')} className="hover:text-white transition-colors cursor-pointer">
                  Group Combos & Bundles
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('offers')} className="hover:text-white transition-colors cursor-pointer text-rose-400 font-semibold">
                  Deals & Special Offers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('updates')} className="hover:text-white transition-colors cursor-pointer">
                  ICAI & Batch Updates
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('resources')} className="hover:text-white transition-colors cursor-pointer">
                  Study Guides & Notes
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faculty')} className="hover:text-white transition-colors cursor-pointer">
                  Faculty Mentors
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('need-help')} className="hover:text-white transition-colors cursor-pointer text-amber-400 font-semibold">
                  Need Help / Counseling
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('order-tracking')} className="hover:text-white transition-colors cursor-pointer text-indigo-400">
                  Track Your Order
                </button>
              </li>
            </ul>
          </div>

          {/* CA Exam Levels & Policies */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Policies & Legal</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('terms')} className="hover:text-white transition-colors cursor-pointer">
                  Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('refund-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Refund & Cancellation
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dispatch-policy')} className="hover:text-white transition-colors cursor-pointer">
                  Book Dispatch Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('student-dashboard')} className="hover:text-white transition-colors cursor-pointer">
                  Student Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('my-orders')} className="hover:text-white transition-colors cursor-pointer">
                  My Orders & Keys
                </button>
              </li>
            </ul>
          </div>

          {/* Admin & Partner Portal */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Admin Section</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.5 rounded border border-amber-500/30">
                13-18
              </span>
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('admin-dashboard')} className="hover:text-white transition-colors cursor-pointer flex items-center">
                  <span>Admin Dashboard</span>
                  <ArrowUpRight className="w-3 h-3 ml-1 opacity-60" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-courses')} className="hover:text-white transition-colors cursor-pointer">
                  Manage Courses
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-combos')} className="hover:text-white transition-colors cursor-pointer">
                  Manage Combos
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-faculties')} className="hover:text-white transition-colors cursor-pointer">
                  Manage Faculties
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-providers')} className="hover:text-white transition-colors cursor-pointer">
                  Manage Providers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-orders')} className="hover:text-white transition-colors cursor-pointer">
                  Manage Orders
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Line */}
        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CA Course Hub. Authorized Partner Marketplace for Chartered Accountancy Aspirants.</p>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleRole}
              className="text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Current Active View: <strong className="text-indigo-400">{isAdmin ? 'Admin View' : 'Student View'}</strong> (Click to Toggle)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
