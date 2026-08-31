import React, { useState, useEffect } from 'react';
import { 
  Network, 
  RefreshCw, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Settings, 
  Plus, 
  Search, 
  Filter, 
  ArrowRight, 
  Database, 
  Activity, 
  Clock, 
  ShieldCheck, 
  SlidersHorizontal,
  ExternalLink,
  ChevronRight,
  Eye,
  Zap,
  Radio,
  FileCode,
  FileSpreadsheet,
  Globe,
  Code
} from 'lucide-react';
import { 
  PageView, 
  ProviderIntegrationConfig, 
  ProviderEngineType, 
  SyncJobRecord 
} from '../../types';
import { DataService, subscribeToData } from '../../services/dataService';
import { SyncEngine } from '../../services/providerEngine/syncEngine';

interface ManageIntegrationsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageIntegrationsPage: React.FC<ManageIntegrationsPageProps> = ({ onNavigate }) => {
  const [configs, setConfigs] = useState<ProviderIntegrationConfig[]>(DataService.getProviderConfigs());
  const [syncJobs, setSyncJobs] = useState<SyncJobRecord[]>(DataService.getSyncJobs());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncingProviderId, setSyncingProviderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'feeds' | 'history'>('feeds');
  const [testResult, setTestResult] = useState<{ providerId: string; healthy: boolean; message: string } | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  // Quick Add Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFeed, setNewFeed] = useState<Partial<ProviderIntegrationConfig>>({
    providerId: '',
    providerName: '',
    integrationType: 'API',
    syncFrequency: 'HOURLY',
    dataSourceSummary: 'REST API v2 Integration',
    pricingRule: 'PROVIDER_PRICE_MINUS_PERCENTAGE',
    pricingRuleValue: 15,
    priceChangePolicy: 'AUTO_UPDATE',
    maxPriceDropPercentAlert: 30,
    maxProductDisappearPercentAlert: 20,
    staleThresholdDays: 3,
    fulfillmentMethod: 'API',
    active: true,
    requiresApproval: false,
    autoPublish: true,
    fieldMappings: [],
    termMappings: []
  });

  useEffect(() => {
    const unsub = subscribeToData(() => {
      setConfigs(DataService.getProviderConfigs());
      setSyncJobs(DataService.getSyncJobs());
    });
    return unsub;
  }, []);

  const totalFeeds = configs.length;
  const activeFeeds = configs.filter(c => c.active).length;
  const healthyFeeds = configs.filter(c => c.healthScore === 'HEALTHY').length;
  const warningFeeds = configs.filter(c => c.healthScore === 'WARNING').length;
  const criticalFeeds = configs.filter(c => c.healthScore === 'CRITICAL').length;
  const pendingReviews = DataService.getPriceHistory().filter(p => p.status === 'PENDING_APPROVAL').length + 
    DataService.getStagingProducts().filter(s => s.status === 'PENDING_APPROVAL').length;
  const anomalyCount = DataService.getAnomalyAlerts().filter(a => !a.acknowledged).length;

  const handleSyncSingle = async (providerId: string) => {
    setSyncingProviderId(providerId);
    try {
      await SyncEngine.syncProvider(providerId, 'MANUAL');
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingProviderId(null);
    }
  };

  const handleSyncAll = async () => {
    setIsSyncingAll(true);
    try {
      await SyncEngine.syncAllProviders();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleTestConnection = async (conf: ProviderIntegrationConfig) => {
    setTestingId(conf.providerId);
    setTestResult(null);
    try {
      const connector = SyncEngine.createConnector(conf);
      const res = await connector.validateConnection();
      setTestResult({
        providerId: conf.providerId,
        healthy: res.healthy,
        message: res.healthy ? `Connection Verified! Latency: ${res.latencyMs}ms. Sample items accessible.` : `Connection Failed: ${res.message}`
      });
    } catch (err: any) {
      setTestResult({
        providerId: conf.providerId,
        healthy: false,
        message: err?.message || 'Handshake failed'
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleCreateFeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeed.providerName) return;

    const providerId = newFeed.providerId || `prov_${newFeed.providerName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    const configToSave: ProviderIntegrationConfig = {
      providerId,
      providerName: newFeed.providerName,
      integrationType: newFeed.integrationType || 'API',
      integrationStatus: 'HEALTHY',
      dataSourceSummary: newFeed.dataSourceSummary || `${newFeed.integrationType} Integration`,
      syncFrequency: newFeed.syncFrequency || 'DAILY',
      active: true,
      requiresApproval: newFeed.requiresApproval || false,
      autoPublish: newFeed.autoPublish || true,
      pricingRule: newFeed.pricingRule || 'PROVIDER_PRICE_MINUS_PERCENTAGE',
      pricingRuleValue: Number(newFeed.pricingRuleValue) || 15,
      priceChangePolicy: newFeed.priceChangePolicy || 'AUTO_UPDATE',
      maxPriceDropPercentAlert: 30,
      maxProductDisappearPercentAlert: 20,
      staleThresholdDays: 3,
      fulfillmentMethod: newFeed.fulfillmentMethod || 'API',
      healthScore: 'HEALTHY',
      fieldMappings: [],
      termMappings: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    DataService.saveProviderConfig(configToSave);
    setIsAddModalOpen(false);
    onNavigate('admin-integration-detail', { providerId });
  };

  const filteredConfigs = configs.filter(c => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const match = c.providerName.toLowerCase().includes(q) || c.providerId.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (typeFilter !== 'ALL' && c.integrationType !== typeFilter) {
      return false;
    }
    if (statusFilter !== 'ALL' && c.healthScore !== statusFilter) {
      return false;
    }
    return true;
  });

  const getTypeIcon = (type: ProviderEngineType) => {
    switch (type) {
      case 'API':
        return <Zap className="w-4 h-4 text-emerald-600" />;
      case 'JSON':
        return <FileCode className="w-4 h-4 text-blue-600" />;
      case 'CSV':
        return <FileSpreadsheet className="w-4 h-4 text-amber-600" />;
      case 'XML':
        return <Radio className="w-4 h-4 text-purple-600" />;
      case 'AUTHORIZED_SCRAPER':
        return <Globe className="w-4 h-4 text-cyan-600" />;
      case 'CUSTOM':
      default:
        return <Code className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Quick Nav */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-sm text-slate-500">
          <button 
            onClick={() => onNavigate('admin-dashboard')}
            className="hover:text-indigo-600 font-medium cursor-pointer"
          >
            Admin Suite
          </button>
          <span>/</span>
          <span className="text-slate-900 font-bold">Provider Data Engine</span>
        </div>

        {/* Quick Review / Alert Shortcuts */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('admin-change-review')}
            className="flex items-center space-x-2 px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs font-semibold hover:bg-amber-100 transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Review Queue</span>
            {pendingReviews > 0 && (
              <span className="bg-amber-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {pendingReviews}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('admin-safety-alerts')}
            className="flex items-center space-x-2 px-3 py-1.5 bg-rose-50 text-rose-800 border border-rose-200 rounded-lg text-xs font-semibold hover:bg-rose-100 transition cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Safety Alerts</span>
            {anomalyCount > 0 && (
              <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {anomalyCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <span className="bg-indigo-500/20 text-indigo-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-400/30 flex items-center gap-1.5">
                <Network className="w-3.5 h-3.5" />
                Multi-Provider Data Engine (~30 Authorized Partners)
              </span>
              <span className="text-xs text-slate-400">Automated Normalization & Sync</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Provider Feed & Synchronizer Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Connect, ingest, normalize, and reconcile course catalogs from coaching academies across India. High-throughput connectors support REST APIs, JSON feeds, scheduled CSVs, XML schemas, and authorized scraping with enterprise safeguards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Connect New Provider Feed</span>
            </button>

            <button
              onClick={handleSyncAll}
              disabled={isSyncingAll}
              className={`flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer ${
                isSyncingAll ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingAll ? 'animate-spin' : ''}`} />
              <span>{isSyncingAll ? 'Syncing All 30 Feeds...' : 'Sync All Feeds Now'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Feeds</div>
          <div className="text-2xl font-black text-slate-900">{totalFeeds}</div>
          <div className="text-[11px] text-slate-500">{activeFeeds} active synchronization schedules</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Healthy Feeds</div>
          <div className="text-2xl font-black text-emerald-600">{healthyFeeds}</div>
          <div className="text-[11px] text-emerald-600 font-medium">100% SLA uptime</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Warnings / Partial</div>
          <div className="text-2xl font-black text-amber-600">{warningFeeds}</div>
          <div className="text-[11px] text-amber-600 font-medium">Rate limit or schema notices</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Critical Errors</div>
          <div className="text-2xl font-black text-rose-600">{criticalFeeds}</div>
          <div className="text-[11px] text-rose-600 font-medium">Last known good cache live</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Review Queue</div>
          <div className="text-2xl font-black text-indigo-600">{pendingReviews}</div>
          <div className="text-[11px] text-indigo-600 font-medium">Pending price & staging approvals</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Catalogue Safeguards</div>
          <div className="text-2xl font-black text-purple-600">{anomalyCount}</div>
          <div className="text-[11px] text-purple-600 font-medium">Safety anomaly checks</div>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('feeds')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'feeds'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Active Provider Feeds ({configs.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Sync Execution Log ({syncJobs.length})
            </button>
          </div>

          {activeTab === 'feeds' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search provider..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="ALL">All Types</option>
                <option value="API">REST API</option>
                <option value="JSON">JSON Feed</option>
                <option value="CSV">Batch CSV</option>
                <option value="XML">XML Feed</option>
                <option value="AUTHORIZED_SCRAPER">Authorized Scraper</option>
                <option value="CUSTOM">Custom Adapter</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="ALL">All Health</option>
                <option value="HEALTHY">Healthy</option>
                <option value="WARNING">Warning</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          )}
        </div>

        {/* Test Result Banner */}
        {testResult && (
          <div className={`p-4 rounded-xl text-xs flex items-center justify-between ${
            testResult.healthy ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            <div className="flex items-center space-x-2">
              {testResult.healthy ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
              <span className="font-semibold">{testResult.message}</span>
            </div>
            <button onClick={() => setTestResult(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* Tab 1: Provider Feeds List */}
        {activeTab === 'feeds' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Provider / Academy</th>
                  <th className="py-3.5 px-4">Connector Type</th>
                  <th className="py-3.5 px-4">Frequency</th>
                  <th className="py-3.5 px-4">Pricing Policy</th>
                  <th className="py-3.5 px-4">Health Status</th>
                  <th className="py-3.5 px-4">Last Sync</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredConfigs.map(conf => {
                  const isSyncing = syncingProviderId === conf.providerId;
                  const isTesting = testingId === conf.providerId;

                  return (
                    <tr key={conf.providerId} className="hover:bg-slate-50/80 transition group">
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 text-sm">{conf.providerName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{conf.providerId} • {conf.dataSourceSummary}</div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {getTypeIcon(conf.integrationType)}
                          {conf.integrationType.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-medium text-slate-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{conf.syncFrequency.replace(/_/g, ' ')}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-800">
                          {conf.pricingRule === 'PROVIDER_PRICE_MINUS_PERCENTAGE' ? `${conf.pricingRuleValue}% Discount Rule` : conf.pricingRule.replace(/_/g, ' ')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {conf.priceChangePolicy === 'AUTO_UPDATE' ? '⚡ Auto-Apply Price Changes' : '🛡️ Requires Admin Approval'}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {conf.healthScore === 'HEALTHY' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Healthy
                          </span>
                        )}
                        {conf.healthScore === 'WARNING' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <AlertTriangle className="w-3 h-3" /> Warning
                          </span>
                        )}
                        {conf.healthScore === 'CRITICAL' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            <XCircle className="w-3 h-3" /> Error
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-slate-500 text-[11px]">
                        {conf.lastSyncAt ? new Date(conf.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never'}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleTestConnection(conf)}
                            disabled={isTesting}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold rounded-lg transition cursor-pointer"
                            title="Test connection and check sample schema"
                          >
                            {isTesting ? 'Testing...' : 'Test'}
                          </button>

                          <button
                            onClick={() => handleSyncSingle(conf.providerId)}
                            disabled={isSyncing}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold rounded-lg transition flex items-center gap-1 cursor-pointer"
                            title="Trigger on-demand catalog synchronization"
                          >
                            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                            <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
                          </button>

                          <button
                            onClick={() => onNavigate('admin-integration-detail', { providerId: conf.providerId })}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold rounded-lg transition flex items-center gap-1 cursor-pointer"
                          >
                            <span>Configure</span>
                            <ChevronRight className="w-3 h-3" />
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

        {/* Tab 2: Sync Execution Log */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {syncJobs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No synchronization logs recorded yet. Trigger a sync to view live execution logs.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {syncJobs.map(job => (
                  <div key={job.syncJobId} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{job.providerName}</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          job.status === 'SUCCESS' 
                            ? 'bg-emerald-100 text-emerald-800'
                            : job.status === 'PARTIAL_SUCCESS'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {job.status}
                        </span>
                        <span className="text-slate-400 text-[11px]">• Triggered by {job.triggeredBy}</span>
                      </div>
                      <div className="text-slate-600 text-[11px] flex flex-wrap items-center gap-3">
                        <span>Fetched: <strong>{job.recordsFetched}</strong></span>
                        <span>Created: <strong>{job.recordsCreated}</strong></span>
                        <span>Updated: <strong>{job.recordsUpdated}</strong></span>
                        <span>Price Changes: <strong>{job.priceChangesCount}</strong></span>
                        <span>Duration: <strong>{job.durationMs}ms</strong></span>
                        <span>Time: <strong>{new Date(job.startedAt).toLocaleString()}</strong></span>
                      </div>
                      {job.errors.length > 0 && (
                        <div className="text-rose-600 text-[11px] bg-rose-50 p-2 rounded-lg mt-1 border border-rose-100">
                          {job.errors.join(' | ')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Connect Provider Feed Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900">Connect New Provider Feed</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateFeed} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Provider / Academy Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Navkar Digital Institute"
                  value={newFeed.providerName}
                  onChange={e => setNewFeed({ ...newFeed, providerName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Connector Feed Type *</label>
                <select
                  value={newFeed.integrationType}
                  onChange={e => setNewFeed({ ...newFeed, integrationType: e.target.value as ProviderEngineType })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none font-semibold text-slate-800"
                >
                  <option value="API">REST API Endpoint (JSON / OAuth / Bearer)</option>
                  <option value="JSON">Remote JSON Catalog Feed URL</option>
                  <option value="CSV">Scheduled Remote CSV / SFTP</option>
                  <option value="XML">XML Catalog Feed</option>
                  <option value="AUTHORIZED_SCRAPER">Authorized Portal Metadata Scraper</option>
                  <option value="CUSTOM">Custom Adapter Integration</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Sync Schedule</label>
                  <select
                    value={newFeed.syncFrequency}
                    onChange={e => setNewFeed({ ...newFeed, syncFrequency: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="HOURLY">Hourly Sync</option>
                    <option value="EVERY_6_HOURS">Every 6 Hours</option>
                    <option value="DAILY">Daily (Nightly)</option>
                    <option value="MANUAL_ONLY">Manual Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Partner Margin Discount %</label>
                  <input
                    type="number"
                    value={newFeed.pricingRuleValue}
                    onChange={e => setNewFeed({ ...newFeed, pricingRuleValue: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Price Change Safeguard Policy</label>
                <select
                  value={newFeed.priceChangePolicy}
                  onChange={e => setNewFeed({ ...newFeed, priceChangePolicy: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-medium"
                >
                  <option value="AUTO_UPDATE">⚡ Auto-Update (Apply provider price updates immediately)</option>
                  <option value="REQUIRE_APPROVAL">🛡️ Require Admin Review (Hold price changes in staging queue)</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm cursor-pointer"
                >
                  Create & Configure Feed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
