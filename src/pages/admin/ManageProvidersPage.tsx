import React, { useState, useEffect, useMemo } from 'react';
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
  Zap,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff
} from 'lucide-react';
import { PageView, Provider } from '../../types';
import { DataService } from '../../services/dataService';
import { AuditService } from '../../services/auditService';

interface ManageProvidersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageProvidersPage: React.FC<ManageProvidersPageProps> = ({ onNavigate }) => {
  const [providers, setProviders] = useState<Provider[]>(DataService.getProviders());
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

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

  useEffect(() => {
    const unsub = DataService.subscribeToData(refreshProviders);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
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

  const handleToggleActive = (p: Provider) => {
    const next = !p.active;
    DataService.updateProvider(p.providerId, { active: next });
    refreshProviders();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: next ? 'PROVIDER_ACTIVATED' : 'PROVIDER_DEACTIVATED',
      entityType: 'PROVIDER',
      entityId: p.providerId,
      details: `Provider ${p.providerName} status toggled to ${next ? 'Active' : 'Inactive'}`
    });
    showNotification(`Provider marked as ${next ? 'Active' : 'Inactive'}.`);
  };

  const handleDelete = (pId: string) => {
    if (window.confirm('Delete this partner provider? Associated courses will be retained in history.')) {
      DataService.deleteProvider(pId);
      refreshProviders();
      AuditService.logAudit({
        actorId: 'admin_1',
        actorName: 'Administrator',
        actorRole: 'SUPER_ADMIN',
        action: 'PROVIDER_DELETED',
        entityType: 'PROVIDER',
        entityId: pId,
        details: `Deleted provider ${pId}`
      });
      showNotification('Provider deleted.');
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
      showNotification('Provider record updated.');
    } else {
      DataService.addProvider(payload);
      showNotification('New provider academy onboarded.');
    }

    setModalOpen(false);
    refreshProviders();
  };

  const filteredProviders = useMemo(() => {
    return providers.filter(p => {
      if (search.trim()) {
        const q = search.toLowerCase();
        return p.providerName.toLowerCase().includes(q) || 
               p.contactEmail.toLowerCase().includes(q) ||
               p.contactPhone?.toLowerCase().includes(q);
      }
      return true;
    });
  }, [providers, search]);

  const totalPages = Math.ceil(filteredProviders.length / itemsPerPage) || 1;
  const paginatedProviders = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProviders.slice(start, start + itemsPerPage);
  }, [filteredProviders, currentPage]);

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Authorized Partner Academies</h2>
          <p className="text-xs text-slate-400">
            Manage authorized course academies, commission margins, fulfillment contacts, and agreement status.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Academy</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search provider name or email..."
            className="w-full bg-slate-950/70 border border-slate-700 text-white pl-9 pr-4 py-2 rounded-xl text-xs focus:border-indigo-500 focus:outline-hidden"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-400">{filteredProviders.length} Partners</span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedProviders.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800">
            No partner academies found.
          </div>
        ) : (
          paginatedProviders.map(p => (
            <div 
              key={p.providerId} 
              className={`bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all ${
                !p.active ? 'opacity-60' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={p.logoUrl} 
                      alt="" 
                      className="w-11 h-11 rounded-xl object-cover border border-slate-700 bg-slate-800 shrink-0" 
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm">{p.providerName}</h4>
                      <span className="inline-block bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5">
                        {p.partnerDiscountMargin}% Hub Margin
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleActive(p)}
                    className={`p-1 rounded-lg cursor-pointer ${
                      p.active ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-slate-500 hover:bg-slate-800'
                    }`}
                    title={p.active ? 'Deactivate Provider' : 'Activate Provider'}
                  >
                    {p.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2">{p.fulfillmentTerms}</p>

                <div className="space-y-1 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{p.contactEmail}</span>
                  </div>
                  {p.contactPhone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>{p.contactPhone}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
                <span className="text-[10px] text-slate-500 font-mono">ID: {p.providerId}</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="p-1.5 text-indigo-400 hover:bg-indigo-500/10 rounded-lg cursor-pointer transition-colors"
                    title="Edit Partner"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(p.providerId)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                    title="Delete Partner"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, filteredProviders.length)}</strong> of <strong>{filteredProviders.length}</strong> partners
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 py-1 font-semibold text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                {editingProvider ? 'Edit Partner Academy' : 'Onboard Partner Academy'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Academy Name *</label>
                <input
                  type="text"
                  required
                  value={formData.providerName}
                  onChange={e => setFormData({ ...formData, providerName: e.target.value })}
                  placeholder="e.g. VSmart Academy / Aldine CA"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Contact Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.contactEmail}
                    onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Contact Phone</label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Discount Margin (%) *</label>
                  <input
                    type="number"
                    required
                    value={formData.partnerDiscountMargin}
                    onChange={e => setFormData({ ...formData, partnerDiscountMargin: Number(e.target.value) })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Agreement Status</label>
                  <select
                    value={formData.agreementStatus}
                    onChange={e => setFormData({ ...formData, agreementStatus: e.target.value as any })}
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  >
                    <option value="active">Active Direct Contract</option>
                    <option value="pending">Pending Agreement</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Fulfillment SLA & Terms</label>
                <textarea
                  rows={3}
                  value={formData.fulfillmentTerms}
                  onChange={e => setFormData({ ...formData, fulfillmentTerms: e.target.value })}
                  placeholder="Key delivery SLAs, courier partners, serial key provisioning instructions..."
                  className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Academy Logo URL</label>
                <input
                  type="text"
                  value={formData.logoUrl}
                  onChange={e => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl cursor-pointer hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer"
                >
                  {editingProvider ? 'Save Partner' : 'Onboard Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
