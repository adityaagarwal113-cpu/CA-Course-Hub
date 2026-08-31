import React, { useState } from 'react';
import { 
  Headphones, 
  MessageSquare, 
  PhoneCall, 
  HelpCircle, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  BookOpen, 
  GraduationCap, 
  ArrowRight,
  User,
  Mail,
  Phone,
  Send
} from 'lucide-react';
import { DataService } from '../services/dataService';
import { PageView, CALevel } from '../types';

interface NeedHelpPageProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const NeedHelpPage: React.FC<NeedHelpPageProps> = ({ onNavigate }) => {
  const [level, setLevel] = useState<CALevel>('CA Final');
  const [subject, setSubject] = useState('');
  const [learningMode, setLearningMode] = useState<'Google Drive' | 'Pen Drive' | 'Android Mobile App'>('Google Drive');
  const [attempt, setAttempt] = useState('Nov 2026');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const settings = DataService.getSettings();
  const whatsappNum = settings.floatingSupport?.whatsappNumber || '+91 98765 43210';
  const whatsappClean = whatsappNum.replace(/[^0-9]/g, '');

  const handleWhatsAppGuidance = () => {
    const msg = `Hi CA Course Hub! I need counseling for ${level}, target attempt ${attempt}. Preferred mode: ${learningMode}. Please recommend the top faculties.`;
    window.open(`https://wa.me/${whatsappClean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleCounselingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200/80 mb-3">
            <Headphones className="w-3.5 h-3.5 text-blue-600" />
            <span>1-on-1 Student Advisory & Counseling</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Need Guidance Choosing Your CA Lectures?
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Our academic mentors provide unbiased comparisons across top faculties, attempt validity recommendations, and combo pricing optimization.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Course Matcher Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Smart Faculty & Course Recommendation</span>
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Answer 4 quick questions to receive a tailored list of matching lectures and authorized combo deals.
            </p>

            {submitted ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-emerald-950">Counseling Request Received!</h3>
                <p className="text-xs text-emerald-800 max-w-md mx-auto">
                  Thank you, {name}! Our student counselor will contact you via WhatsApp / Phone at <span className="font-bold">{phone}</span> within 2 hours with tailored faculty suggestions.
                </p>
                <div className="pt-3">
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs text-emerald-800 font-bold underline"
                  >
                    Submit another query
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCounselingSubmit} className="space-y-4 text-xs">
                {/* 1. CA Level */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">1. Target CA Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['CA Final', 'CA Intermediate', 'CA Foundation'] as CALevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`py-2 px-3 rounded-lg border font-bold text-center transition ${
                          level === lvl
                            ? 'bg-blue-50 border-blue-600 text-blue-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Target Exam Attempt */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">2. Target Exam Attempt</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Nov 2026', 'May 2027', 'Nov 2027', 'May 2028'].map((att) => (
                      <button
                        key={att}
                        type="button"
                        onClick={() => setAttempt(att)}
                        className={`py-2 px-2 rounded-lg border font-bold text-center transition ${
                          attempt === att
                            ? 'bg-blue-50 border-blue-600 text-blue-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {att}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Preferred Mode */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">3. Preferred Video Lecture Mode</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Google Drive', 'Pen Drive', 'Android Mobile App'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setLearningMode(m)}
                        className={`py-2 px-2 rounded-lg border font-bold text-center transition ${
                          learningMode === m
                            ? 'bg-blue-50 border-blue-600 text-blue-800'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Student Contact */}
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Your Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Rohan Sharma"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">WhatsApp / Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Request Faculty Counseling & Combo Deals</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Instant Channels & FAQ Shortcut */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* WhatsApp Direct */}
            <div className="bg-emerald-950 text-white rounded-2xl p-6 border border-emerald-800 shadow-xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Instant WhatsApp Chat</h3>
                  <p className="text-xs text-emerald-300">Average response time: &lt; 5 mins</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Chat directly with our student support team for instant faculty comparisons, validity checking, and discount codes.
              </p>
              <button
                onClick={handleWhatsAppGuidance}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Open WhatsApp Support</span>
              </button>
            </div>

            {/* Quick Self-Help Resources */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Self-Service Resources</h3>
              
              <button
                onClick={() => onNavigate('resources', { level })}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition border border-slate-200/80 flex items-center justify-between group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Faculty Comparison Guides</h4>
                  <p className="text-[11px] text-slate-500">Read in-depth reviews comparing teaching styles & compilers</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('combos', { level })}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition border border-slate-200/80 flex items-center justify-between group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Group Combo Bundles</h4>
                  <p className="text-[11px] text-slate-500">Save up to 35% with authorized multi-subject combos</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate('track-order')}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition border border-slate-200/80 flex items-center justify-between group"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">Track Existing Order</h4>
                  <p className="text-[11px] text-slate-500">Check UTR verification status and book courier dispatches</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
