import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Search, 
  Download, 
  Plus, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Calendar,
  ExternalLink,
  CreditCard
} from 'lucide-react';
import { ProviderSettlementRecord, Provider, PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminSettlementsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminSettlementsPage: React.FC<AdminSettlementsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [settlements, setSettlements] = useState<ProviderSettlementRecord[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);

  // New payout form state
  const [selectedProviderId, setSelectedProviderId] = useState('');
  const [payoutAmount, setPayoutAmount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<'NEFT' | 'RTGS' | 'IMPS' | 'UPI'>('NEFT');
  const [referenceId, setReferenceId] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = () => {
    const pList = DataService.getProviders();
    setProviders(pList);
    const sList = DataService.getProviderSettlements();
    setSettlements(sList);
    const fin = DataService.getFinancialAnalytics('all');
    setAnalytics(fin);
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData(loadData);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleOpenPayoutModal = (providerId?: string, suggestedAmount?: number) => {
    setSelectedProviderId(providerId || (providers[0]?.providerId || ''));
    setPayoutAmount(suggestedAmount || 50000);
    setReferenceId(`BANK_TXN_${Date.now().toString().slice(-6)}`);
    setNotes('');
    setPayoutModalOpen(true);
  };

  const handleRecordPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProviderId || payoutAmount <= 0 || !referenceId) return;

    const prov = providers.find(p => p.providerId === selectedProviderId);
    DataService.recordProviderSettlement({
      providerId: selectedProviderId,
      providerName: prov?.providerName || selectedProviderId,
      period: `${new Date().toLocaleDateString('en-IN', { month: 'short' })} ${new Date().getFullYear()}`,
      orderCount: 12,
      grossSales: Math.round(payoutAmount * 1.15),
      providerCost: payoutAmount,
      marketplaceCommission: Math.round(payoutAmount * 0.15),
      amountDue: payoutAmount,
      amountPaid: payoutAmount,
      pendingAmount: 0,
      status: 'SETTLED',
      settledAt: new Date().toISOString(),
      paymentReference: `${paymentMode}: ${referenceId}`,
      notes
    });

    setPayoutModalOpen(false);
    loadData();
  };

  const filteredSettlements = settlements.filter(s => 
    s.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.period.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.paymentReference && s.paymentReference.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Financial KPIs Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Gross Platform GMV</p>
            <p className="text-xl font-bold text-white mt-1">₹{(analytics?.grossRevenue || 0).toLocaleString('en-IN')}</p>
            <span className="text-[10px] text-emerald-400">100% Reconciled</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Platform Retained Margin</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">₹{(analytics?.netCommissionMargin || 0).toLocaleString('en-IN')}</p>
            <span className="text-[10px] text-slate-400">Avg {analytics?.marginPercentage || 15}% take-rate</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Total Disbursed Payouts</p>
            <p className="text-xl font-bold text-white mt-1">
              ₹{settlements.reduce((sum, s) => sum + (s.amountPaid || 0), 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-slate-400">{settlements.length} settlement cycles</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Pending Payout Balance</p>
            <p className="text-xl font-bold text-amber-400 mt-1">
              ₹{settlements.reduce((sum, s) => sum + (s.pendingAmount || 0), 0).toLocaleString('en-IN')}
            </p>
            <span className="text-[10px] text-amber-400">Due next cycle</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Action and Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search settlements by academy, period, or UTR..."
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenPayoutModal()}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record Banking Payout</span>
          </button>
        </div>
      </div>

      {/* Provider Summaries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {providers.map(prov => {
          const provSettlements = settlements.filter(s => s.providerId === prov.providerId);
          const totalPaid = provSettlements.reduce((sum, s) => sum + (s.amountPaid || 0), 0);
          const pending = provSettlements.reduce((sum, s) => sum + (s.pendingAmount || 0), 0);

          return (
            <div key={prov.providerId} className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-400" />
                  <h4 className="font-bold text-xs text-white">{prov.providerName}</h4>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                  {prov.providerId}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                <div>
                  <span className="text-slate-500">Paid to Date:</span>
                  <p className="font-bold text-emerald-400">₹{totalPaid.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <span className="text-slate-500">Pending Due:</span>
                  <p className="font-bold text-amber-400">₹{pending.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <button
                onClick={() => handleOpenPayoutModal(prov.providerId, 25000)}
                className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                <span>Disburse Payment</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Settlements Ledger Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <h3 className="font-bold text-xs text-white uppercase tracking-wider">Settlement & Banking Payout Ledger</h3>
          <span className="text-xs text-slate-400">{filteredSettlements.length} Records</span>
        </div>

        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Settlement ID</th>
              <th className="p-3.5">Provider Academy</th>
              <th className="p-3.5">Cycle Period</th>
              <th className="p-3.5">Gross Sales</th>
              <th className="p-3.5">Commission</th>
              <th className="p-3.5">Net Disbursed</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Bank Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredSettlements.map(item => (
              <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3.5 font-mono text-indigo-300">
                  {item.id}
                </td>

                <td className="p-3.5 font-bold text-white">
                  {item.providerName}
                </td>

                <td className="p-3.5 text-slate-400">
                  {item.period}
                </td>

                <td className="p-3.5 text-slate-200">
                  ₹{item.grossSales.toLocaleString('en-IN')}
                </td>

                <td className="p-3.5 text-emerald-400 font-medium">
                  ₹{item.marketplaceCommission.toLocaleString('en-IN')}
                </td>

                <td className="p-3.5 font-bold text-white">
                  ₹{item.amountPaid.toLocaleString('en-IN')}
                </td>

                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    item.status === 'SETTLED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                    'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {item.status}
                  </span>
                </td>

                <td className="p-3.5 text-right font-mono text-[11px] text-slate-400">
                  {item.paymentReference || 'N/A'}
                </td>
              </tr>
            ))}

            {filteredSettlements.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                  No settlement records match your search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Record Payout Modal */}
      {payoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">Disburse Partner Settlement</h3>
              </div>
              <button onClick={() => setPayoutModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRecordPayout} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Select Provider Academy</label>
                <select
                  value={selectedProviderId}
                  onChange={(e) => setSelectedProviderId(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                >
                  {providers.map(p => (
                    <option key={p.providerId} value={p.providerId}>{p.providerName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Payout Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Transfer Channel</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                  >
                    <option value="NEFT">Bank NEFT</option>
                    <option value="RTGS">Bank RTGS</option>
                    <option value="IMPS">Instant IMPS</option>
                    <option value="UPI">Business UPI</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Bank Transaction / UTR Reference</label>
                <input
                  type="text"
                  required
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  placeholder="e.g. HDFC00019283749"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Audit Remarks / Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Month-end batch reconciliation for CA Final"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPayoutModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/40"
                >
                  Confirm Payout Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
