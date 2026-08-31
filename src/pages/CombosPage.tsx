import React, { useState } from 'react';
import { 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  Percent, 
  ArrowRight, 
  ShieldCheck,
  Search,
  SlidersHorizontal
} from 'lucide-react';
import { PageView, CALevel, Combo } from '../types';
import { DataService } from '../services/dataService';
import { ComboCard } from '../components/ComboCard';

interface CombosPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  initialLevel?: CALevel;
}

export const CombosPage: React.FC<CombosPageProps> = ({
  onNavigate,
  initialLevel,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>(initialLevel || 'All');
  const [search, setSearch] = useState('');

  const combos = DataService.getCombos();

  const filteredCombos = combos.filter(cb => {
    if (!cb.active) return false;
    if (selectedLevel !== 'All' && cb.level !== selectedLevel) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = cb.comboName.toLowerCase().includes(q);
      const matchFac = cb.facultyName.toLowerCase().includes(q);
      const matchSubs = cb.subjects.some(s => s.toLowerCase().includes(q));
      if (!matchName && !matchFac && !matchSubs) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-950 text-white rounded-3xl p-8 sm:p-10 relative overflow-hidden shadow-xl border border-indigo-900/50">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full text-indigo-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Maximum Savings on Multi-Subject Bundles</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            CA Group Combos & Mega Packages
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Prepare entire CA Groups with India&rsquo;s most trusted faculty combinations. Save up to ₹17,500 compared to individual standalone purchases, with synchronized exam schedules and bundled hardcopy books.
          </p>

          {/* Level Switcher */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {(['All', 'CA Final', 'CA Intermediate', 'CA Foundation'] as const).map(lvl => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-white text-indigo-950 shadow-md'
                    : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search combos by subject or faculty..."
            className="w-full bg-slate-50 text-slate-900 pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:bg-white focus:outline-indigo-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
        </div>

        <span className="text-xs font-semibold text-slate-600">
          Showing <strong>{filteredCombos.length}</strong> available combo packages
        </span>
      </div>

      {/* Combos Grid */}
      {filteredCombos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Layers className="w-10 h-10 text-indigo-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No combos found</h3>
          <p className="text-xs text-slate-500">Try changing your level filter or search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredCombos.map(combo => (
            <ComboCard
              key={combo.comboId}
              combo={combo}
              onNavigate={onNavigate}
              onViewDetails={id => onNavigate('combo-details', { comboId: id })}
              onBuyNow={cb => onNavigate('checkout', { singleItem: cb, itemType: 'combo' })}
            />
          ))}
        </div>
      )}
    </div>
  );
};
