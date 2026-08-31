import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Check, 
  ShieldCheck, 
  Clock 
} from 'lucide-react';
import { PageView, CatalogueAnomalyAlert } from '../../types';
import { DataService, subscribeToData } from '../../services/dataService';
import { SyncEngine } from '../../services/providerEngine/syncEngine';

interface SafetyAlertsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const SafetyAlertsPage: React.FC<SafetyAlertsPageProps> = ({ onNavigate }) => {
  const [alerts, setAlerts] = useState<CatalogueAnomalyAlert[]>(DataService.getAnomalyAlerts());
  const [retryingId, setRetryingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToData(() => {
      setAlerts(DataService.getAnomalyAlerts());
    });
    return unsub;
  }, []);

  const activeAlerts = alerts.filter(a => !a.acknowledged);
  const resolvedAlerts = alerts.filter(a => a.acknowledged);

  const handleAcknowledge = (alertId: string) => {
    DataService.acknowledgeAnomalyAlert(alertId);
  };

  const handleRetrySync = async (alert: CatalogueAnomalyAlert) => {
    setRetryingId(alert.alertId);
    try {
      await SyncEngine.syncProvider(alert.providerId, 'MANUAL');
      DataService.acknowledgeAnomalyAlert(alert.alertId);
    } catch (e) {
      console.error(e);
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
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
              <span className="text-xs text-rose-600 font-bold uppercase tracking-wider">Enterprise Catalog Protections</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Catalogue Safety & Anomaly Alerts</h1>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-sm font-bold text-slate-900">
            Active Safety Anomalies ({activeAlerts.length})
          </h2>
          <span className="text-xs text-slate-400">
            Auto-publishing is temporarily suspended when anomalies are triggered to prevent accidental catalog wipeouts.
          </span>
        </div>

        {activeAlerts.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto" />
            <div className="font-bold text-slate-900 text-sm">All Provider Catalogues Operating Normally</div>
            <p className="text-slate-400 text-xs">No excessive deletions, sudden mass discounts, or endpoint failures detected.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeAlerts.map(alert => (
              <div 
                key={alert.alertId} 
                className="p-5 rounded-2xl border border-rose-200 bg-rose-50/50 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3">
                    <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{alert.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-200 text-rose-800">
                          {alert.severity}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">{alert.providerName}</span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleRetrySync(alert)}
                      disabled={retryingId === alert.alertId}
                      className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${retryingId === alert.alertId ? 'animate-spin' : ''}`} />
                      <span>Retry Feed</span>
                    </button>

                    <button
                      onClick={() => handleAcknowledge(alert.alertId)}
                      className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                    >
                      Acknowledge & Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resolved Alerts History */}
        {resolvedAlerts.length > 0 && (
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Resolved Anomalies History ({resolvedAlerts.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {resolvedAlerts.map(alert => (
                <div key={alert.alertId} className="py-3 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-700">{alert.title}</span>
                    <span>•</span>
                    <span>{alert.providerName}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {new Date(alert.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
