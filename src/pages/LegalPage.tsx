import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Lock, 
  RotateCcw, 
  XCircle, 
  Headphones, 
  Info,
  Calendar,
  ChevronRight,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { DataService } from '../services/dataService';
import { PageView } from '../types';

interface LegalPageProps {
  slug?: 'terms' | 'privacy' | 'refund-policy' | 'cancellation-policy' | 'contact' | 'about';
  onNavigate: (view: PageView, params?: any) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ slug = 'about', onNavigate }) => {
  const [activeSlug, setActiveSlug] = useState<string>(slug);

  useEffect(() => {
    if (slug) setActiveSlug(slug);
    window.scrollTo(0, 0);
  }, [slug]);

  const page = DataService.getLegalPage(activeSlug);

  const menuItems = [
    { slug: 'about', title: 'About CA Course Hub', icon: Info, pageView: 'about' as PageView },
    { slug: 'terms', title: 'Terms & Conditions', icon: FileText, pageView: 'terms' as PageView },
    { slug: 'privacy', title: 'Privacy Policy', icon: Lock, pageView: 'privacy' as PageView },
    { slug: 'refund-policy', title: 'Refund Policy', icon: RotateCcw, pageView: 'refund-policy' as PageView },
    { slug: 'cancellation-policy', title: 'Cancellation Policy', icon: XCircle, pageView: 'cancellation-policy' as PageView },
    { slug: 'contact', title: 'Contact & Student Support', icon: Headphones, pageView: 'contact' as PageView }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Navigation Sidebar */}
          <div className="lg:col-span-4 space-y-2">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                Legal & Governance
              </h3>
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSlug === item.slug;
                  return (
                    <button
                      key={item.slug}
                      id={`legal-nav-${item.slug}`}
                      onClick={() => {
                        setActiveSlug(item.slug);
                        onNavigate(item.pageView);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                        isActive
                          ? 'bg-blue-700 text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span>{item.title}</span>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick Contact Card */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-2xl p-5 shadow-xs">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Headphones className="w-4 h-4 text-blue-400" />
                <span>Student Support Desk</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Have specific questions regarding course serial keys, exam attempts, or UTR verification?
              </p>
              <div className="space-y-2 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-blue-400" />
                  <span>support@cacoursehub.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-blue-400" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>Connaught Place, New Delhi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-xs">
              
              <div className="border-b border-slate-100 pb-6 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded">
                    Official Documentation
                  </span>
                  {page?.lastUpdated && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Last Updated: {page.lastUpdated}</span>
                    </div>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                  {page?.title || 'Policy & Information'}
                </h1>
              </div>

              {/* Rendered Body Text */}
              <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
                {page?.content}
              </div>

              {/* Contact specific CTA */}
              {activeSlug === 'contact' && (
                <div className="mt-8 pt-8 border-t border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 mb-4">Send a Direct Message</h3>
                  <form onSubmit={(e) => { e.preventDefault(); alert('Your message has been sent to our student counseling team. We will reply within 2 business hours.'); }} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                        <input type="text" required placeholder="Rohan Sharma" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                        <input type="email" required placeholder="rohan@example.com" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Subject / Query Category</label>
                      <select className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                        <option>Course Selection & Faculty Guidance</option>
                        <option>Payment & UTR Verification Status</option>
                        <option>Serial Key / Software Player Activation</option>
                        <option>Textbook Courier Tracking</option>
                        <option>Institute Partner Inquiry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Your Message</label>
                      <textarea rows={4} required placeholder="Please describe your query with order ID or course name..." className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
                    </div>
                    <button type="submit" className="px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-lg text-xs transition shadow-xs">
                      Submit Message
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
