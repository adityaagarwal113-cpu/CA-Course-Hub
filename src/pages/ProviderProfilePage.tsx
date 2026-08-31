import React, { useState, useEffect } from 'react';
import { PageView, Provider, Faculty, Course, Combo } from '../types';
import { DataService } from '../services/dataService';
import { CourseCard } from '../components/CourseCard';
import { ComboCard } from '../components/ComboCard';
import { 
  Building2, 
  Globe, 
  Mail, 
  Phone, 
  Star, 
  ShieldCheck, 
  BookOpen, 
  Layers, 
  Users, 
  ArrowLeft,
  Share2,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface ProviderProfilePageProps {
  providerId: string;
  onNavigate: (page: PageView, params?: any) => void;
}

export const ProviderProfilePage: React.FC<ProviderProfilePageProps> = ({ providerId, onNavigate }) => {
  const [provider, setProvider] = useState<Provider | undefined>();
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [combos, setCombos] = useState<Combo[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'courses' | 'combos' | 'faculties'>('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const profile = DataService.getProviderProfile(providerId);
    setProvider(profile.provider);
    setFaculties(profile.faculties);
    setCourses(profile.courses);
    setCombos(profile.combos);
  }, [providerId]);

  if (!provider) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Provider Not Found</h2>
        <p className="text-slate-500 mt-2">The requested authorized provider does not exist.</p>
        <button
          onClick={() => onNavigate('all-courses')}
          className="mt-6 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium"
        >
          Explore All Courses
        </button>
      </div>
    );
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => onNavigate('all-courses')}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-semibold mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </button>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-4 border-slate-800 bg-white p-2 shrink-0 shadow-lg flex items-center justify-center">
              {provider.logoUrl ? (
                <img
                  src={provider.logoUrl}
                  alt={provider.providerName}
                  className="w-full h-full object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Building2 className="w-16 h-16 text-slate-400" />
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Authorized Academy Partner
                </span>
                {provider.rating && (
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {provider.rating} Partner Rating
                  </span>
                )}
                <span className="px-3 py-1 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700">
                  Integration: {provider.integrationType}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                {provider.providerName}
              </h1>

              <p className="text-slate-300 text-sm mt-2 max-w-3xl">
                {provider.description || 'Authorized CA course provider with direct batch fulfillment and original player license provisioning.'}
              </p>

              {/* Website & Contacts */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4 text-xs text-slate-400">
                {provider.websiteUrl && (
                  <a
                    href={provider.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white flex items-center gap-1 transition"
                  >
                    <Globe className="w-3.5 h-3.5" /> Visit Academy Website <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {provider.contactEmail && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> {provider.contactEmail}
                  </span>
                )}
                {provider.contactPhone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {provider.contactPhone}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleShare}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Link Copied!' : 'Share Provider'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Fulfillment & Operational Policies */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-3">Order & Key Delivery Process</h3>
              <p className="text-slate-600 text-xs leading-relaxed mb-4">
                {provider.orderProcess || 'Express processing within 24 hours of payment verification.'}
              </p>

              <h4 className="font-semibold text-slate-800 text-xs mb-1">Activation Guidelines</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                {provider.activationProcess || 'Serial key and software player link emailed directly to student email.'}
              </p>
            </div>

            {/* Faculties at this Academy */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" /> Partner Faculties ({faculties.length})
              </h3>
              <div className="space-y-3">
                {faculties.map(fac => (
                  <div
                    key={fac.facultyId}
                    onClick={() => onNavigate('faculty-profile', { facultyId: fac.facultyId })}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition border border-transparent hover:border-slate-200"
                  >
                    <img
                      src={fac.imageUrl}
                      alt={fac.facultyName}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <h4 className="font-semibold text-xs text-slate-900 truncate hover:text-indigo-600">
                        {fac.facultyName}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">{fac.subjects.join(', ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Catalog */}
          <div className="lg:col-span-3 space-y-6">
            {/* Filter Tabs */}
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Offerings ({courses.length + combos.length})
              </button>
              <button
                onClick={() => setActiveTab('courses')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'courses' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Individual Courses ({courses.length})
              </button>
              <button
                onClick={() => setActiveTab('combos')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeTab === 'combos' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Combos ({combos.length})
              </button>
            </div>

            {/* Courses */}
            {(activeTab === 'all' || activeTab === 'courses') && courses.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  Individual Courses ({courses.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {courses.map(course => (
                    <CourseCard key={course.courseId} course={course} onNavigate={onNavigate} />
                  ))}
                </div>
              </div>
            )}

            {/* Combos */}
            {(activeTab === 'all' || activeTab === 'combos') && combos.length > 0 && (
              <div className="pt-4">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-amber-600" />
                  Combos ({combos.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {combos.map(combo => (
                    <ComboCard key={combo.comboId} combo={combo} onNavigate={onNavigate} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
