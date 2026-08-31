import React, { useState } from 'react';
import { 
  Globe, 
  Save, 
  Check, 
  Search, 
  Share2, 
  Code, 
  Eye,
  FileText
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { SeoConfig, PageView } from '../../types';

interface AdminSeoSettingsProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminSeoSettings: React.FC<AdminSeoSettingsProps> = ({ onNavigate }) => {
  const [seoConfigs, setSeoConfigs] = useState<SeoConfig[]>(() => DataService.getSeoConfigs());
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const currentConfig = seoConfigs.find(s => (s.pageKey || (s as any).page) === selectedPage) || {
    id: `seo_${selectedPage}`,
    pageKey: selectedPage,
    seoTitle: 'CA Course Hub - Buy CA Final, Inter & Foundation Video Lectures',
    metaDescription: 'Compare and purchase authorized CA courses with verified UPI payment and serial key delivery.',
    title: 'CA Course Hub - Buy CA Final, Inter & Foundation Video Lectures',
    description: 'Compare and purchase authorized CA courses with verified UPI payment and serial key delivery.',
    ogTitle: 'CA Course Hub',
    ogDescription: 'Authorized partner marketplace for CA exam prep.',
    ogImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80'
  };

  const handleUpdate = (field: string, value: any) => {
    const updated = seoConfigs.map(s => {
      if ((s.pageKey || (s as any).page) === selectedPage) {
        return { 
          ...s, 
          [field]: value,
          ...(field === 'title' ? { seoTitle: value } : {}),
          ...(field === 'description' ? { metaDescription: value } : {}),
          ...(field === 'seoTitle' ? { title: value } : {}),
          ...(field === 'metaDescription' ? { description: value } : {})
        };
      }
      return s;
    });
    setSeoConfigs(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.saveSeoConfigs(seoConfigs);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const pages = [
    { key: 'home', label: 'Homepage (/)' },
    { key: 'updates', label: 'Latest Updates (/updates)' },
    { key: 'resources', label: 'Study Resources (/resources)' },
    { key: 'offers', label: 'Deals & Offers (/offers)' },
    { key: 'all-courses', label: 'All Courses Directory (/all-courses)' },
    { key: 'combos', label: 'Combo Bundles (/combos)' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-900 mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>Search Engine Optimization & Social Sharing</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            SEO & Social Meta Tag Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Optimize meta titles, descriptions, canonical URLs, and Open Graph previews across all marketplace views.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-lg transition flex items-center gap-1.5 shadow-xs"
        >
          <Save className="w-4 h-4" />
          <span>Save All SEO Settings</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>SEO settings updated successfully across all pages!</span>
        </div>
      )}

      {/* Main Form & Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Page Selector & Inputs */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Target Page</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {pages.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedPage(p.key)}
                  className={`py-2 px-3 rounded-lg border text-xs font-bold text-left transition ${
                    selectedPage === p.key
                      ? 'bg-purple-50 border-purple-600 text-purple-900 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">Meta Title Tag</label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentConfig.title.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={currentConfig.title}
                onChange={(e) => handleUpdate('title', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">Meta Description</label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentConfig.description.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={currentConfig.description}
                onChange={(e) => handleUpdate('description', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Social Preview Image URL (OG Image)</label>
              <input
                type="url"
                value={currentConfig.ogImage || ''}
                onChange={(e) => handleUpdate('ogImage', e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right: Live Google Search & Social Card Preview */}
        <div className="lg:col-span-5 space-y-4">
          {/* Google SERP Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" />
              <span>Google SERP Live Preview</span>
            </h4>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left font-sans space-y-1">
              <div className="text-[11px] text-emerald-800 font-mono truncate">
                https://cacoursehub.com/{selectedPage === 'home' ? '' : selectedPage}
              </div>
              <div className="text-sm font-medium text-blue-800 hover:underline line-clamp-1">
                {currentConfig.title}
              </div>
              <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {currentConfig.description}
              </div>
            </div>
          </div>

          {/* Social Share Preview Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp / LinkedIn Social Card</span>
            </h4>
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              {currentConfig.ogImage && (
                <div className="h-32 w-full bg-slate-200">
                  <img
                    src={currentConfig.ogImage}
                    alt="Social preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-3">
                <div className="text-[10px] uppercase font-bold text-slate-400">cacoursehub.com</div>
                <div className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5">{currentConfig.title}</div>
                <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{currentConfig.description}</div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
