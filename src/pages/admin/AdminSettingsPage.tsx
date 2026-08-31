import React, { useState, useEffect } from 'react';
import { PageView, MarketplaceSettings } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Settings, 
  Save, 
  ArrowLeft, 
  QrCode, 
  Phone, 
  Mail, 
  MessageSquare, 
  ShieldCheck, 
  CheckCircle,
  Bell
} from 'lucide-react';

interface AdminSettingsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminSettingsPage: React.FC<AdminSettingsPageProps> = ({ onNavigate }) => {
  const [settings, setSettings] = useState<MarketplaceSettings>(DataService.getSettings());
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states
  const [marketplaceName, setMarketplaceName] = useState(settings.marketplaceName);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [supportPhone, setSupportPhone] = useState(settings.supportPhone);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  
  // UPI states
  const [upiId, setUpiId] = useState(settings.upiSettings.upiId);
  const [merchantName, setMerchantName] = useState(settings.upiSettings.merchantName);
  const [autoVerifyMockUPI, setAutoVerifyMockUPI] = useState(settings.upiSettings.autoVerifyMockUPI);
  
  // Notification states
  const [emailAlertsOnOrder, setEmailAlertsOnOrder] = useState(settings.notificationSettings.emailAlertsOnOrder);
  const [paymentExpiryMinutes, setPaymentExpiryMinutes] = useState(settings.paymentExpiryMinutes || 30);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    DataService.saveSettings({
      marketplaceName,
      supportEmail,
      supportPhone,
      whatsappNumber,
      paymentExpiryMinutes: Number(paymentExpiryMinutes),
      upiSettings: {
        ...settings.upiSettings,
        upiId,
        merchantName,
        autoVerifyMockUPI
      },
      notificationSettings: {
        ...settings.notificationSettings,
        emailAlertsOnOrder
      }
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
              <Settings className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Global Marketplace Settings
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Configure UPI QR receiver address, customer support contacts, and fulfillment automated policies.
              </p>
            </div>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-900">
          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Settings Successfully Updated</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              All payment routes and portal parameters are synced across the marketplace.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* UPI Payment Configuration */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <QrCode className="w-5 h-5 text-indigo-600" /> UPI Merchant Payment Architecture
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Merchant UPI ID (VPA) *
              </label>
              <input
                type="text"
                required
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                placeholder="e.g. cacoursehub@icici"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-slate-400">All dynamic QR codes will route payments to this VPA.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Merchant Business Name *
              </label>
              <input
                type="text"
                required
                value={merchantName}
                onChange={e => setMerchantName(e.target.value)}
                placeholder="e.g. CA Course Hub Marketplace"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="autoMockUPI"
              checked={autoVerifyMockUPI}
              onChange={e => setAutoVerifyMockUPI(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
            />
            <label htmlFor="autoMockUPI" className="text-xs font-semibold text-slate-800 cursor-pointer">
              Enable instant test simulation mode for demo checkouts
            </label>
          </div>
        </div>

        {/* Customer Support & Contact Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <Phone className="w-5 h-5 text-indigo-600" /> Student Helpline & Support Channels
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                required
                value={supportEmail}
                onChange={e => setSupportEmail(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Direct Calling Phone
              </label>
              <input
                type="text"
                required
                value={supportPhone}
                onChange={e => setSupportPhone(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                WhatsApp Helpline
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={e => setWhatsappNumber(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* System & Notification Policies */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-5 h-5 text-indigo-600" /> Operational & Notification Policies
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unpaid Order Expiry Window (Minutes)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={paymentExpiryMinutes}
                onChange={e => setPaymentExpiryMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-slate-400">Time allotted for student to submit UTR confirmation.</span>
            </div>

            <div className="flex items-center pt-6">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="emailAlerts"
                  checked={emailAlertsOnOrder}
                  onChange={e => setEmailAlertsOnOrder(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="emailAlerts" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  Send instant email notification to admin upon new orders
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-sm"
          >
            <Save className="w-4 h-4" /> Save Global Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
