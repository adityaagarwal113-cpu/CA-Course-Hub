import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  SlidersHorizontal, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Check, 
  X, 
  Eye, 
  Filter, 
  Search, 
  Layers, 
  DollarSign, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { 
  PageView, 
  PriceHistoryRecord, 
  StagingProduct 
} from '../../types';
import { DataService, subscribeToData } from '../../services/dataService';

interface ChangeReviewQueuePageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ChangeReviewQueuePage: React.FC<ChangeReviewQueuePageProps> = ({ onNavigate }) => {
  const [priceHistory, setPriceHistory] = useState<PriceHistoryRecord[]>(DataService.getPriceHistory());
  const [stagingProducts, setStagingProducts] = useState<StagingProduct[]>(DataService.getStagingProducts());
  const [activeTab, setActiveTab] = useState<'prices' | 'staging'>('prices');
  const [search, setSearch] = useState('');
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const unsub = subscribeToData(() => {
      setPriceHistory(DataService.getPriceHistory());
      setStagingProducts(DataService.getStagingProducts());
    });
    return unsub;
  }, []);

  const pendingPrices = priceHistory.filter(p => p.status === 'PENDING_APPROVAL');
  const pendingStaging = stagingProducts.filter(s => s.status === 'PENDING_APPROVAL' || s.status === 'DUPLICATE_FLAGGED');

  const handleApprovePrice = (id: string) => {
    DataService.approvePriceChange(id, 'Admin');
  };

  const handleRejectPrice = (id: string) => {
    DataService.rejectPriceChange(id, 'Admin', rejectReason || 'Declined by administrator');
    setRejectModalId(null);
    setRejectReason('');
  };

  const handleApproveStaging = (id: string) => {
    DataService.approveStagingProduct(id, 'Admin');
  };

  const handleRejectStaging = (id: string) => {
    DataService.rejectStagingProduct(id, 'Admin');
  };

  const handleApproveAllPrices = () => {
    pendingPrices.forEach(p => DataService.approvePriceChange(p.priceChangeId, 'Admin'));
  };

  const handleApproveAllStaging = () => {
    pendingStaging.filter(s => s.status !== 'DUPLICATE_FLAGGED').forEach(s => DataService.approveStagingProduct(s.stagingId, 'Admin'));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('admin-integrations')}
            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-amber-600 font-bold uppercase tracking-wider">Quality & Price Guardrails</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Change Review & Staging Queue</h1>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {activeTab === 'prices' && pendingPrices.length > 0 && (
            <button
              onClick={handleApproveAllPrices}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
            >
              ✓ Approve All ({pendingPrices.length}) Price Changes
            </button>
          )}
          {activeTab === 'staging' && pendingStaging.length > 0 && (
            <button
              onClick={handleApproveAllStaging}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
            >
              ✓ Approve All Verified Products
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('prices')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'prices' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Pending Price Changes ({pendingPrices.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('staging')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'staging' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Staged New Products ({pendingStaging.length})</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PENDING PRICE CHANGES */}
        {activeTab === 'prices' && (
          <div className="space-y-4">
            {pendingPrices.length === 0 ? (
              <div className="text-center py-16 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <div className="font-bold text-slate-800 text-sm">Price Review Queue is Clear</div>
                <p className="text-slate-400 text-xs">All provider pricing updates are synchronized or automatically applied.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Product Title</th>
                      <th className="py-3 px-4">Provider</th>
                      <th className="py-3 px-4">Old Price</th>
                      <th className="py-3 px-4">New Ingested Price</th>
                      <th className="py-3 px-4">Difference</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pendingPrices.map(p => {
                      const diffPartner = p.newPartnerPrice - p.oldPartnerPrice;
                      const isDrop = diffPartner < 0;

                      return (
                        <tr key={p.priceChangeId} className="hover:bg-slate-50">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">{p.productTitle}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{p.productId} • {p.productType}</div>
                          </td>

                          <td className="py-3.5 px-4 font-semibold text-slate-700">
                            {p.providerName}
                          </td>

                          <td className="py-3.5 px-4 font-mono text-slate-500">
                            <div>MRP: ₹{p.oldMrp.toLocaleString('en-IN')}</div>
                            <div>Partner: ₹{p.oldPartnerPrice.toLocaleString('en-IN')}</div>
                          </td>

                          <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                            <div>MRP: ₹{p.newMrp.toLocaleString('en-IN')}</div>
                            <div className="text-indigo-600">Partner: ₹{p.newPartnerPrice.toLocaleString('en-IN')}</div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 font-bold ${isDrop ? 'text-emerald-600' : 'text-amber-600'}`}>
                              {isDrop ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                              {isDrop ? '-' : '+'}₹{Math.abs(diffPartner).toLocaleString('en-IN')}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => handleApprovePrice(p.priceChangeId)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => setRejectModalId(p.priceChangeId)}
                                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg transition cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: STAGED PRODUCTS QUEUE */}
        {activeTab === 'staging' && (
          <div className="space-y-4">
            {pendingStaging.length === 0 ? (
              <div className="text-center py-16 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <div className="font-bold text-slate-800 text-sm">Staging Queue is Empty</div>
                <p className="text-slate-400 text-xs">All incoming products have been published or approved.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingStaging.map(s => {
                  const data = s.proposedData as any;
                  const isDuplicate = s.status === 'DUPLICATE_FLAGGED';

                  return (
                    <div key={s.stagingId} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4 shadow-sm hover:border-indigo-200 transition">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {s.providerName}
                            </span>
                            {isDuplicate && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Duplicate Flagged
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-slate-400">Score: {s.confidenceScore}%</span>
                          </div>
                          <h3 className="font-bold text-slate-900 text-sm mt-1">{data.courseName || data.comboName}</h3>
                          <div className="text-[11px] text-slate-500">{data.facultyName} • {data.level} • {data.subject || 'Multi-Subject'}</div>
                        </div>

                        <div className="text-right font-mono">
                          <div className="text-sm font-black text-indigo-600">₹{(data.partnerPrice || 0).toLocaleString('en-IN')}</div>
                          <div className="text-[11px] text-slate-400 line-through">₹{(data.mrp || 0).toLocaleString('en-IN')}</div>
                        </div>
                      </div>

                      {s.matchReason && (
                        <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-medium">
                          Match Intelligence: {s.matchReason}
                        </div>
                      )}

                      <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => handleRejectStaging(s.stagingId)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApproveStaging(s.stagingId)}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Approve & Publish to Store
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectModalId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-black text-slate-900 text-base">Reject Price Change</h3>
            <p className="text-xs text-slate-500">Provide an optional reason for the audit trail.</p>
            <input
              type="text"
              placeholder="e.g. Excessive price hike above agreed SLA ceiling"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setRejectModalId(null)}
                className="px-4 py-2 text-slate-600 text-xs font-semibold hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleRejectPrice(rejectModalId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
