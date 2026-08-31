import { AuditLog } from '../types';

const AUDIT_STORAGE_KEY = 'ca_hub_audit_logs_v1';

function loadAuditLogs(): AuditLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) {
      const initial: AuditLog[] = [
        {
          logId: 'audit_init_1',
          actorId: 'admin_sys',
          actorRole: 'admin',
          actorName: 'Super Administrator',
          action: 'SYSTEM_INITIALIZATION',
          resourceType: 'system' as any,
          resourceId: 'SYS_HUB_2026',
          details: 'Initialized CA Course Hub marketplace suite and multi-provider architecture.',
          timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
        {
          logId: 'audit_order_881',
          actorId: 'admin_sys',
          actorRole: 'admin',
          actorName: 'Aditya (Admin)',
          action: 'ORDER_DISPATCHED',
          resourceType: 'order',
          resourceId: 'ORD-2026-881',
          details: 'Marked order as dispatched with DTDC Courier Tracking: DTDC-DL-8829104',
          timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
        },
      ];
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as AuditLog[];
  } catch (e) {
    console.error('Error loading audit logs:', e);
    return [];
  }
}

function saveAuditLogs(logs: AuditLog[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving audit logs:', e);
  }
}

export const AuditService = {
  getLogs(): AuditLog[] {
    return loadAuditLogs();
  },

  logAction(entry: Omit<AuditLog, 'logId' | 'timestamp'>): AuditLog {
    const logs = loadAuditLogs();
    const newLog: AuditLog = {
      ...entry,
      logId: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    // Keep last 500 logs
    if (logs.length > 500) logs.pop();
    saveAuditLogs(logs);
    return newLog;
  },

  logAudit(entry: Omit<AuditLog, 'logId' | 'timestamp'>): AuditLog {
    return this.logAction(entry);
  },

  getLogsByResource(resourceType: string, resourceId: string): AuditLog[] {
    return loadAuditLogs().filter(l => l.resourceType === resourceType && l.resourceId === resourceId);
  },
};
