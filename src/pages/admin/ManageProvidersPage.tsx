import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  X, 
  ArrowLeft, 
  Mail, 
  Phone, 
  ShieldCheck,
  Network,
  Zap,
  ChevronRight
} from 'lucide-react';
import { PageView, Provider } from '../../types';
import { DataService } from '../../services/dataService';

interface ManageProvidersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageProvidersPage: React.FC<ManageProvidersPageProps> = ({ onNavigate }) => {
  const [providers, setProviders] = useState<Provider[]>(DataService.getProviders());
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

  const [formData, setFormData] = useState<Partial<Provider>>({
    providerName: '',
    contactEmail: '',
    contactPhone: '',
    agreementStatus: 'active',
    partnerDiscountMargin: 20,
    logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=300&auto=format&fit=crop&q=80',
    fulfillmentTerms: 'LMS keys generated within 4 hours; books couriered via BlueDart.',
    active: true,
  });

  const refreshProviders = () => {
    setProviders(DataService.getProviders());
  };

  const handleOpenAdd = () => {
    setEditingProvider(null);
    setFormData({
      providerName: '',
      contactEmail: 'partner@academy.com',
      contactPhone: '+91 98000 00000',
      agreementStatus: 'active',
      partnerDiscountMargin: 20,
      logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=300&auto=format&fit=crop&q=80',
      fulfillmentTerms: 'Official direct partner fulfillment with 24-48hr book dispatch.',
      active: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Provider) => {
    setEditingProvider(p);
    setFormData(p);
    setModalOpen(true);
  };

  const handleDelete = (pId: string) => {
    if (window.confirm('Delete this partner provider?')) {
      DataService.deleteProvider(pId);
      refreshProviders();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      ...formData,
      partnerDiscountMargin: Number(formData.partnerDiscountMargin) || 15,
    } as any;

    if (editingProvider) {
      DataService.updateProvider(editingProvider.providerId, payload);
    } else {
      DataService.addProvider(payload);
    }

    setModalOpen(false);
    refreshProviders();
  };

  const filteredProviders = providers.filter(p => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.providerName.toLowerCase().includes(q) || p.contactEmail.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="inline-flex items-center space-x-1 text-xs font-bold text-slate-500 hover:text-indigo-600 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Suite</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            17. Manage Authorized Partner Providers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure partnering institutes, publication agreements, LMS servers, and commission rates.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('admin-integrations')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 cursor-pointer"
          >
            <Network className="w-4 h-4" />
            <span>Open Provider Data Engine</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md shadow-sky-600/20 flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Partner Academy</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Provider Name</th>
                <th className="p-3.5">Contact Email & Phone</th>
                <th className="p-3.5">Agreement Status</th>
                <th className="p-3.5">Partner Margin</th>
                <th className="p-3.5">Data Feed</th>
                <th className="p-3.5">Fulfillment Terms</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProviders.map(p => {
                const conf = DataService.getProviderConfig(p.providerId);

                return (
                  <tr key={p.providerId} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-slate-900">
                      <div className="flex items-center space-x-3">
                        <img src={p.logoUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        <div>
                          <span>{p.providerName}</span>
                          <span className="block font-mono text-[10px] text-slate-400 font-normal">{p.providerId}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-600">
                      <span className="block font-medium">{p.contactEmail}</span>
                      <span className="text-[10px] text-slate-400">{p.contactPhone}</span>
                    </td>
                    <td className="p-3.5">
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                        {p.agreementStatus}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">{p.partnerDiscountMargin}% Margin</td>
                    <td className="p-3.5">
                      {conf ? (
                        <button
                          onClick={() => onNavigate('admin-integration-detail', { providerId: p.providerId })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 text-[11px] cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-indigo-600" />
                          <span>{conf.integrationType}</span>
                          <ChevronRight className="w-3 h-3 text-indigo-400" />
                        </button>
                      ) : (
                        <button
                          onClick={() => onNavigate('admin-integrations')}
                          className="text-[11px] text-slate-400 hover:text-indigo-600 underline cursor-pointer"
                        >
                          + Configure Feed
                        </button>
                      )}
                    </td>
                    <td className="p-3.5 text-slate-600 max-w-xs truncate">{p.fulfillmentTerms}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg cursor-pointer"
                        title="Edit Provider"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.providerId)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Delete Provider"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <h3 className="text-lg font-black text-slate-900">
                {editingProvider ? 'Edit Partner Provider' : 'Add Partner Academy'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Institute / Provider Name *</label>
                <input
                  type="text"
                  required
                  value={formData.providerName}
                  onChange={e => setFormData({ ...formData, providerName: e.target.value })}
                  placeholder="e.g. Aldine CA Academy"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Contact Phone</label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Partner Margin (%)</label>
                  <input
                    type="number"
                    value={formData.partnerDiscountMargin}
                    onChange={e => setFormData({ ...formData, partnerDiscountMargin: Number(e.target.value) })}
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Agreement Status</label>
                  <select
                    value={formData.agreementStatus}
                    onChange={e => setFormData({ ...formData, agreementStatus: e.target.value as any })}
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  >
                    <option value="active">Active Verified</option>
                    <option value="pending">Pending Agreement</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Fulfillment Terms & Dispatch Rules</label>
                <textarea
                  rows={2}
                  value={formData.fulfillmentTerms}
                  onChange={e => setFormData({ ...formData, fulfillmentTerms: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Logo URL</label>
                <input
                  type="text"
                  value={formData.logoUrl}
                  onChange={e => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-md shadow-sky-600/20"
                >
                  {editingProvider ? 'Save Changes' : 'Add Provider'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
