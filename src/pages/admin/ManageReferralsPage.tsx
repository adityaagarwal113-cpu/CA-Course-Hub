import React, { useState, useEffect } from 'react';
import { PageView, ReferralRecord, ReferralStatus } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Users, 
  Gift, 
  IndianRupee, 
  CheckCircle, 
  Clock, 
  XCircle, 
  ArrowLeft, 
  Settings,
  Save
} from 'lucide-react';

interface ManageReferralsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageReferralsPage: React.FC<ManageReferralsPageProps> = ({ onNavigate }) => {
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [settings, setSettings] = useState(DataService.getSettings());
  const [savedMessage, setSavedMessage] = useState('');

  // Referral config state
  const [referrerReward, setReferrerReward] = useState(settings.referralSettings.referrerReward);
  const [newStudentDiscount, setNewStudentDiscount] = useState(settings.referralSettings.newStudentDiscount);
  const [minimumOrderValue, setMinimumOrderValue] = useState(settings.referralSettings.minimumOrderValue);
  const [enabled, setEnabled] = useState(settings.referralSettings.enabled);

  const loadData = () => {
    setReferrals(DataService.getReferrals());
    const currentSettings = DataService.getSettings();
    setSettings(currentSettings);
    setReferrerReward(currentSettings.referralSettings.referrerReward);
    setNewStudentDiscount(currentSettings.referralSettings.newStudentDiscount);
    setMinimumOrderValue(currentSettings.referralSettings.minimumOrderValue);
    setEnabled(currentSettings.referralSettings.enabled);
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.saveSettings({
      referralSettings: {
        ...settings.referralSettings,
        referrerReward: Number(referrerReward),
        newStudentDiscount: Number(newStudentDiscount),
        minimumOrderValue: Number(minimumOrderValue),
        enabled
      }
    });
    setSavedMessage('Referral program settings updated successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const handleUpdateStatus拼 = (referralId: string, status: ReferralStatus) => {
    DataService.updateReferralStatus(referralId, status);
    loadData();
  };

  const totalRewardsPaid = referrals
    .filter(r => r.status === 'REWARDED')
    .reduce((sum, r) => sum + r.rewardAmount, 0);

  const totalRewardsPending = referrals
    .filter(r => r.status === 'QUALIFIED' || r.status === 'PENDING')
    .reduce((sum, r) => sum + r.rewardAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <Gift className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Student Referral Program
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Configure student referral discounts, bonus cashbacks, and track referral order claims.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Referrals</div>
          <div className="text-3xl font-bold text-slate-900">{referrals.length}</div>
          <div className="text-xs text-indigo-600 mt-1 font-medium">Orders generated via peer invitations</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Cashback Disbursed</div>
          <div className="text-3xl font-bold text-emerald-600">₹{totalRewardsPaid.toLocaleString('en-IN')}</div>
          <div className="text-xs text-emerald-700 mt-1 font-medium">Paid to student bank accounts / UPI</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Pending Qualified Rewards</div>
          <div className="text-3xl font-bold text-amber-600">₹{totalRewardsPending.toLocaleString('en-IN')}</div>
          <div className="text-xs text-amber-700 mt-1 font-medium">Awaiting payout clearance</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Settings Configuration */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-600" /> Program Parameters
            </h3>

            {savedMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl mb-4">
                {savedMessage}
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Referrer Reward Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={referrerReward}
                  onChange={e => setReferrerReward(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-[11px] text-slate-400">Cashback given to existing student per successful referral.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Student Welcome Discount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={newStudentDiscount}
                  onChange={e => setNewStudentDiscount(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-[11px] text-slate-400">Instant checkout deduction on the new student's first purchase.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Min. Order Value for Referral (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={minimumOrderValue}
                  onChange={e => setMinimumOrderValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="refEnabled"
                  checked={enabled}
                  onChange={e => setEnabled(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="refEnabled" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  Referral Program Active
                </label>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" /> Save Parameters
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Referral Ledger */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Referral Activity Log</h3>
              <span className="text-xs text-slate-500">{referrals.length} Total Records</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Referral Code</th>
                    <th className="p-3.5">Invited Student</th>
                    <th className="p-3.5">Order Ref</th>
                    <th className="p-3.5">Order Amount</th>
                    <th className="p-3.5">Reward</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {referrals.map(r => (
                    <tr key={r.referralId} className="hover:bg-slate-50/70">
                      <td className="p-3.5 font-mono font-bold text-indigo-700">
                        {r.referralCode}
                      </td>
                      <td className="p-3.5 font-medium text-slate-900">
                        {r.newStudentName || r.newStudentId}
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {r.orderId}
                      </td>
                      <td className="p-3.5 font-semibold text-slate-900">
                        ₹{r.orderAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 font-bold text-emerald-600">
                        ₹{r.rewardAmount}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'REWARDED' ? 'bg-emerald-100 text-emerald-800' :
                          r.status === 'QUALIFIED' ? 'bg-amber-100 text-amber-800' :
                          r.status === 'CANCELLED' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {r.status !== 'REWARDED' && (
                          <button
                            onClick={() => handleUpdateStatus拼(r.referralId, 'REWARDED')}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md font-semibold text-[11px] transition"
                          >
                            Mark Paid
                          </button>
                        )}
                        {r.status === 'REWARDED' && (
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center justify-end gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Disbursed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
