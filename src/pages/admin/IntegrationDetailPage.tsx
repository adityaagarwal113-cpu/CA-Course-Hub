import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  RefreshCw, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Database, 
  Zap, 
  Key, 
  Sliders, 
  Layers, 
  FileText, 
  Check, 
  Plus, 
  Trash2, 
  Eye, 
  ShieldCheck, 
  Clock, 
  Send
} from 'lucide-react';
import { 
  PageView, 
  ProviderIntegrationConfig, 
  FieldMappingRule, 
  TermNormalizationRule, 
  ProviderEngineType, 
  PricingRuleType, 
  PriceChangePolicy, 
  ProviderFulfillmentMethod 
} from '../../types';
import { DataService, subscribeToData } from '../../services/dataService';
import { SyncEngine } from '../../services/providerEngine/syncEngine';

interface IntegrationDetailPageProps {
  providerId: string;
  onNavigate: (page: PageView, params?: any) => void;
}

export const IntegrationDetailPage: React.FC<IntegrationDetailPageProps> = ({ providerId, onNavigate }) => {
  const [config, setConfig] = useState<ProviderIntegrationConfig | undefined>(
    DataService.getProviderConfig(providerId)
  );

  const [activeTab, setActiveTab] = useState<'connection' | 'mappings' | 'terms' | 'pricing' | 'raw_test'>('connection');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ healthy: boolean; message: string; latencyMs?: number; sample?: any } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncOutcome, setSyncOutcome] = useState<any>(null);

  // New Mapping / Term State
  const [newMapping, setNewMapping] = useState<FieldMappingRule>({
    targetField: 'courseName',
    sourceField: '',
    required: true,
    dataType: 'string',
    transformFunction: 'none'
  });

  const [newTerm, setNewTerm] = useState<TermNormalizationRule>({
    category: 'level',
    externalTerm: '',
    normalizedTerm: ''
  });

  useEffect(() => {
    const unsub = subscribeToData(() => {
      setConfig(DataService.getProviderConfig(providerId));
    });
    return unsub;
  }, [providerId]);

  if (!config) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center space-y-4">
        <h2 className="text-xl font-black text-slate-900">Provider Feed Configuration Not Found</h2>
        <p className="text-sm text-slate-500">Provider ID: {providerId}</p>
        <button
          onClick={() => onNavigate('admin-integrations')}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl cursor-pointer"
        >
          Back to Integrations
        </button>
      </div>
    );
  }

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    DataService.saveProviderConfig(config);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }, 300);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const connector = SyncEngine.createConnector(config);
      const res = await connector.validateConnection();
      const fetchSample = await connector.fetchProducts();

      setTestResult({
        healthy: res.healthy,
        message: res.message,
        latencyMs: res.latencyMs,
        sample: fetchSample.rawProducts.slice(0, 2)
      });
    } catch (err: any) {
      setTestResult({
        healthy: false,
        message: err.message || 'Connection handshake failed'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleRunSync = async () => {
    setIsSyncing(true);
    setSyncOutcome(null);
    try {
      const outcome = await SyncEngine.syncProvider(config.providerId, 'MANUAL');
      setSyncOutcome(outcome);
    } catch (e: any) {
      setSyncOutcome({ status: 'FAILED', errors: [e.message] });
    } finally {
      setIsSyncing(false);
    }
  };

  const addMappingRule = () => {
    if (!newMapping.sourceField.trim()) return;
    const updated = [...(config.fieldMappings || []), newMapping];
    setConfig({ ...config, fieldMappings: updated });
    setNewMapping({
      targetField: 'courseName',
      sourceField: '',
      required: true,
      dataType: 'string',
      transformFunction: 'none'
    });
  };

  const removeMappingRule = (idx: number) => {
    const updated = [...(config.fieldMappings || [])];
    updated.splice(idx, 1);
    setConfig({ ...config, fieldMappings: updated });
  };

  const addTermRule = () => {
    if (!newTerm.externalTerm.trim() || !newTerm.normalizedTerm.trim()) return;
    const updated = [...(config.termMappings || []), newTerm];
    setConfig({ ...config, termMappings: updated });
    setNewTerm({
      category: 'level',
      externalTerm: '',
      normalizedTerm: ''
    });
  };

  const removeTermRule = (idx: number) => {
    const updated = [...(config.termMappings || [])];
    updated.splice(idx, 1);
    setConfig({ ...config, termMappings: updated });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onNavigate('admin-integrations')}
            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-600 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-indigo-600 font-bold uppercase tracking-wider">Feed Details</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-mono text-slate-500">{config.providerId}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">{config.providerName}</h1>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunSync}
            disabled={isSyncing}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Catalog Now'}</span>
          </button>

          <button
            onClick={() => handleSave()}
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving Changes...' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Feed configuration saved successfully. Synchronizer updated.</span>
        </div>
      )}

      {/* Sync Outcome Banner */}
      {syncOutcome && (
        <div className={`p-4 rounded-xl text-xs border space-y-2 ${
          syncOutcome.status === 'SUCCESS' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}>
          <div className="flex items-center justify-between font-bold">
            <span className="flex items-center gap-1.5">
              {syncOutcome.status === 'SUCCESS' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
              Sync Job Completed: {syncOutcome.status}
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Job ID: {syncOutcome.syncJobId}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-medium">
            <div>Fetched: <strong>{syncOutcome.recordsFetched}</strong></div>
            <div>Created: <strong>{syncOutcome.recordsCreated}</strong></div>
            <div>Updated: <strong>{syncOutcome.recordsUpdated}</strong></div>
            <div>Price Changes: <strong>{syncOutcome.priceChangesCount}</strong></div>
          </div>
          {syncOutcome.errors?.length > 0 && (
            <div className="text-rose-600 text-[11px] mt-1">
              Errors: {syncOutcome.errors.join(' | ')}
            </div>
          )}
        </div>
      )}

      {/* Main Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-100 bg-slate-50/50 p-2 gap-1">
          <button
            onClick={() => setActiveTab('connection')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'connection' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Connection & Endpoint
          </button>
          <button
            onClick={() => setActiveTab('mappings')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'mappings' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Field Mapping Rules ({config.fieldMappings?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'terms' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Term Normalization ({config.termMappings?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'pricing' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            4. Pricing & Fulfillment Policies
          </button>
          <button
            onClick={() => setActiveTab('raw_test')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'raw_test' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            5. Live Test & Raw Schema Inspector
          </button>
        </div>

        <div className="p-6">
          {/* TAB 1: CONNECTION & ENDPOINT */}
          {activeTab === 'connection' && (
            <div className="space-y-6 text-xs max-w-3xl">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Connector Feed Type</label>
                  <select
                    value={config.integrationType}
                    onChange={e => setConfig({ ...config, integrationType: e.target.value as ProviderEngineType })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                  >
                    <option value="API">REST API Endpoint (JSON / OAuth / Bearer)</option>
                    <option value="JSON">Remote JSON Catalog Feed URL</option>
                    <option value="CSV">Scheduled Remote CSV / SFTP</option>
                    <option value="XML">XML Catalog Feed</option>
                    <option value="AUTHORIZED_SCRAPER">Authorized Portal Metadata Scraper</option>
                    <option value="CUSTOM">Custom Adapter Integration</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sync Schedule Frequency</label>
                  <select
                    value={config.syncFrequency}
                    onChange={e => setConfig({ ...config, syncFrequency: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="HOURLY">Hourly Sync</option>
                    <option value="EVERY_6_HOURS">Every 6 Hours</option>
                    <option value="DAILY">Daily (Nightly Sync)</option>
                    <option value="MANUAL_ONLY">Manual Trigger Only</option>
                  </select>
                </div>
              </div>

              {/* API Config Sub-form */}
              {config.integrationType === 'API' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-indigo-600" /> REST API Configuration
                  </h3>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">API Base URL Endpoint *</label>
                    <input
                      type="text"
                      value={config.apiConfig?.apiUrl || ''}
                      onChange={e => setConfig({
                        ...config,
                        apiConfig: { ...(config.apiConfig || { httpMethod: 'GET', authType: 'BEARER_TOKEN' }), apiUrl: e.target.value }
                      })}
                      placeholder="https://api.partner.com/v2/ca/catalog"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">HTTP Method</label>
                      <select
                        value={config.apiConfig?.httpMethod || 'GET'}
                        onChange={e => setConfig({
                          ...config,
                          apiConfig: { ...(config.apiConfig || { apiUrl: '', authType: 'BEARER_TOKEN' }), httpMethod: e.target.value as any }
                        })}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                      >
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Authentication Scheme</label>
                      <select
                        value={config.apiConfig?.authType || 'BEARER_TOKEN'}
                        onChange={e => setConfig({
                          ...config,
                          apiConfig: { ...(config.apiConfig || { apiUrl: '', httpMethod: 'GET' }), authType: e.target.value as any }
                        })}
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                      >
                        <option value="BEARER_TOKEN">Bearer Token (OAuth 2.0 / JWT)</option>
                        <option value="API_KEY">API Key in Header (X-API-Key)</option>
                        <option value="BASIC_AUTH">HTTP Basic Auth</option>
                        <option value="NONE">Public / No Auth Required</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Backend Secret Name (Stored Securely)</label>
                    <input
                      type="text"
                      value={config.apiConfig?.authSecretKeyName || ''}
                      onChange={e => setConfig({
                        ...config,
                        apiConfig: { ...(config.apiConfig || { apiUrl: '', httpMethod: 'GET', authType: 'BEARER_TOKEN' }), authSecretKeyName: e.target.value }
                      })}
                      placeholder="e.g. VSMART_API_SECRET_KEY"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Credentials remain server-side; never exposed to browser.</p>
                  </div>
                </div>
              )}

              {/* JSON Feed Config Sub-form */}
              {config.integrationType === 'JSON' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">JSON Feed Endpoint</h3>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Catalog Feed URL *</label>
                    <input
                      type="text"
                      value={config.jsonConfig?.feedUrl || ''}
                      onChange={e => setConfig({
                        ...config,
                        jsonConfig: { ...(config.jsonConfig || { authType: 'NONE' }), feedUrl: e.target.value }
                      })}
                      placeholder="https://aldine.edu.in/feeds/courses.json"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {/* CSV Config Sub-form */}
              {config.integrationType === 'CSV' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">Remote CSV Source</h3>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Remote CSV URL</label>
                    <input
                      type="text"
                      value={config.csvConfig?.remoteCsvUrl || ''}
                      onChange={e => setConfig({
                        ...config,
                        csvConfig: { ...(config.csvConfig || { hasHeaders: true, delimiter: ',' }), remoteCsvUrl: e.target.value }
                      })}
                      placeholder="https://bbvirtuals.com/partners/catalog.csv"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Scraper Config Sub-form */}
              {config.integrationType === 'AUTHORIZED_SCRAPER' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center space-x-2 text-indigo-700 bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    <span className="text-[11px] font-medium">
                      Authorized Scraper Guardrail: Only extract public course catalogue metadata. Respects robots.txt, domain restrictions, and throttled request rates.
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Target Portal Catalog URL *</label>
                    <input
                      type="text"
                      value={config.scraperConfig?.targetUrl || ''}
                      onChange={e => setConfig({
                        ...config,
                        scraperConfig: {
                          ...(config.scraperConfig || {
                            itemWrapperSelector: '.course-card',
                            courseNameSelector: 'h3',
                            allowedDomains: [],
                            respectRobotsTxt: true
                          }),
                          targetUrl: e.target.value
                        }
                      })}
                      placeholder="https://swapnilpatni.com/ca-courses"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 font-sans">Course Card Selector</label>
                      <input
                        type="text"
                        value={config.scraperConfig?.itemWrapperSelector || ''}
                        onChange={e => setConfig({
                          ...config,
                          scraperConfig: { ...(config.scraperConfig as any), itemWrapperSelector: e.target.value }
                        })}
                        placeholder=".product-card"
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1 font-sans">Course Title Selector</label>
                      <input
                        type="text"
                        value={config.scraperConfig?.courseNameSelector || ''}
                        onChange={e => setConfig({
                          ...config,
                          scraperConfig: { ...(config.scraperConfig as any), courseNameSelector: e.target.value }
                        })}
                        placeholder="h3.title"
                        className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FIELD MAPPING RULES */}
          {activeTab === 'mappings' && (
            <div className="space-y-6 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Target Course & Combo Field Mappings</h3>
                  <p className="text-slate-500 text-[11px]">Map provider raw key names to CA Course Hub internal schema fields.</p>
                </div>
              </div>

              {/* Add New Rule */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Field</label>
                  <select
                    value={newMapping.targetField}
                    onChange={e => setNewMapping({ ...newMapping, targetField: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="courseName">courseName (Title)</option>
                    <option value="facultyName">facultyName (Educator)</option>
                    <option value="subject">subject (CA Subject)</option>
                    <option value="level">level (Final / Inter / Foundation)</option>
                    <option value="mode">mode (Google Drive / Pen Drive)</option>
                    <option value="mrp">mrp (Retail Price ₹)</option>
                    <option value="partnerPrice">partnerPrice (Wholesale ₹)</option>
                    <option value="attempt">attempt (May / Nov Cycle)</option>
                    <option value="views">views (1.5 / 1.8 Views)</option>
                    <option value="validity">validity (6 / 12 Months)</option>
                    <option value="booksIncluded">booksIncluded (Study Material)</option>
                    <option value="imageUrl">imageUrl (Poster / Banner)</option>
                    <option value="description">description</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Source Attribute Key in Feed *</label>
                  <input
                    type="text"
                    placeholder="e.g. product_title or wholesale_cost"
                    value={newMapping.sourceField}
                    onChange={e => setNewMapping({ ...newMapping, sourceField: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Transform</label>
                  <select
                    value={newMapping.transformFunction}
                    onChange={e => setNewMapping({ ...newMapping, transformFunction: e.target.value as any })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl"
                  >
                    <option value="none">None (Direct copy)</option>
                    <option value="trim">Trim Whitespace</option>
                    <option value="uppercase">Uppercase</option>
                    <option value="strip_html">Strip HTML Tags</option>
                    <option value="extract_number">Extract Numeric Value</option>
                  </select>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={addMappingRule}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    + Add Rule
                  </button>
                </div>
              </div>

              {/* Mappings Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-2.5 px-3">Target Field</th>
                      <th className="py-2.5 px-3">Source Key in Feed</th>
                      <th className="py-2.5 px-3">Transform</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(config.fieldMappings || []).map((m, idx) => (
                      <tr key={`${config.providerId}-mapping-${m.targetField}-${m.sourceField}-${idx}`} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-indigo-700">{m.targetField}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-800">{m.sourceField}</td>
                        <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{m.transformFunction || 'none'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => removeMappingRule(idx)}
                            className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: TERM NORMALIZATION */}
          {activeTab === 'terms' && (
            <div className="space-y-6 text-xs">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Term Normalization Dictionary</h3>
                <p className="text-slate-500 text-[11px]">Translate inconsistent provider taxonomy into uniform marketplace terminology.</p>
              </div>

              {/* Add New Term */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newTerm.category}
                    onChange={e => setNewTerm({ ...newTerm, category: e.target.value as any })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl"
                  >
                    <option value="level">Level (Final / Inter / Foundation)</option>
                    <option value="subject">Subject Name</option>
                    <option value="mode">Delivery Mode</option>
                    <option value="attempt">Exam Attempt</option>
                    <option value="faculty">Faculty Name</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Provider Term / Acronym</label>
                  <input
                    type="text"
                    placeholder="e.g. DT or Final or BB Sir"
                    value={newTerm.externalTerm}
                    onChange={e => setNewTerm({ ...newTerm, externalTerm: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Normalized Internal Term</label>
                  <input
                    type="text"
                    placeholder="e.g. Direct Tax Laws & Int. Tax"
                    value={newTerm.normalizedTerm}
                    onChange={e => setNewTerm({ ...newTerm, normalizedTerm: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={addTermRule}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    + Add Term Rule
                  </button>
                </div>
              </div>

              {/* Terms Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Provider Raw Term</th>
                      <th className="py-2.5 px-3">Marketplace Standard Term</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(config.termMappings || []).map((t, idx) => (
                      <tr key={`${config.providerId}-term-${t.category}-${t.externalTerm}-${idx}`} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-semibold text-slate-600 uppercase text-[10px]">{t.category}</td>
                        <td className="py-2.5 px-3 font-mono text-amber-700">{t.externalTerm}</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">{t.normalizedTerm}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => removeTermRule(idx)}
                            className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: PRICING & FULFILLMENT */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 text-xs max-w-3xl">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Pricing Calculation Rules</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pricing Rule Model</label>
                    <select
                      value={config.pricingRule}
                      onChange={e => setConfig({ ...config, pricingRule: e.target.value as PricingRuleType })}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800"
                    >
                      <option value="PROVIDER_PRICE_MINUS_PERCENTAGE">Discount from MRP by Fixed % (e.g. 15%)</option>
                      <option value="PROVIDER_PRICE_MINUS_FIXED">Discount from MRP by Flat Amount (e.g. ₹2,000)</option>
                      <option value="PROVIDER_PROVIDED_PARTNER_PRICE">Direct Wholesale Price from Feed</option>
                      <option value="FIXED_PARTNER_PRICE">Fixed Target Partner Price</option>
                      <option value="MANUAL">Manual Pricing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rule Value (% or Flat ₹)</label>
                    <input
                      type="number"
                      value={config.pricingRuleValue}
                      onChange={e => setConfig({ ...config, pricingRuleValue: Number(e.target.value) })}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price Change Safeguard Policy</label>
                  <select
                    value={config.priceChangePolicy}
                    onChange={e => setConfig({ ...config, priceChangePolicy: e.target.value as PriceChangePolicy })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="AUTO_UPDATE">⚡ Auto-Apply (Immediately update catalog prices upon feed sync)</option>
                    <option value="REQUIRE_APPROVAL">🛡️ Require Admin Review (Hold price changes in staging queue)</option>
                  </select>
                </div>
              </div>

              {/* Order Forwarding Method */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Order Fulfillment & Dispatch Method</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fulfillment Channel</label>
                    <select
                      value={config.fulfillmentMethod}
                      onChange={e => setConfig({ ...config, fulfillmentMethod: e.target.value as ProviderFulfillmentMethod })}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-slate-800"
                    >
                      <option value="API">Direct Automated API (Immediate LMS Key Generation)</option>
                      <option value="PROVIDER_DASHBOARD">Provider Dedicated Portal Queue</option>
                      <option value="EMAIL">Automated Email Dispatch</option>
                      <option value="MANUAL">Manual Admin Operations</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Notification Email</label>
                    <input
                      type="email"
                      value={config.notificationEmail || ''}
                      onChange={e => setConfig({ ...config, notificationEmail: e.target.value })}
                      placeholder="orders@partneracademy.com"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LIVE TEST & SCHEMA INSPECTOR */}
          {activeTab === 'raw_test' && (
            <div className="space-y-6 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Live Endpoint Handshake & Raw Payload Inspector</h3>
                  <p className="text-slate-500 text-[11px]">Validate connector responsiveness and view sample normalized payloads.</p>
                </div>

                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  <Play className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Handshaking...' : 'Execute Live Handshake'}</span>
                </button>
              </div>

              {testResult && (
                <div className={`p-4 rounded-2xl border space-y-3 ${
                  testResult.healthy ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  <div className="flex items-center space-x-2 font-bold text-sm">
                    {testResult.healthy ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <XCircle className="w-5 h-5 text-rose-600" />}
                    <span>{testResult.message}</span>
                  </div>
                  {testResult.latencyMs !== undefined && (
                    <div className="text-[11px] font-mono">Handshake Latency: {testResult.latencyMs}ms</div>
                  )}

                  {testResult.sample && (
                    <div className="space-y-2 pt-2">
                      <div className="font-bold text-xs uppercase tracking-wider text-slate-700">Sample Raw Payloads Extracted:</div>
                      <pre className="p-3 bg-slate-900 text-emerald-400 rounded-xl overflow-x-auto text-[11px] font-mono leading-relaxed">
                        {JSON.stringify(testResult.sample, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
