import React, { useState } from 'react';
import { Sparkles, Database, RotateCcw, ShieldCheck, X, CheckCircle2, ChevronRight } from 'lucide-react';
import { DataService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';

export const DemoBanner: React.FC = () => {
  const { isAdmin, toggleRole } = useAuth();
  const [showArchModal, setShowArchModal] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleResetData = () => {
    DataService.resetToDemoSeed();
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 2500);
  };

  return (
    <>
      <aside aria-label="Prototype Notification" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white text-xs border-b border-indigo-900/50 py-2 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="bg-indigo-500/30 text-indigo-300 text-[10px] font-extrabold px-2 py-0.5 rounded border border-indigo-400/30 flex items-center">
              <Sparkles className="w-3 h-3 mr-1 text-amber-300" />
              PHASE 1 READY
            </span>
            <span className="text-slate-300 hidden sm:inline">
              Running with <strong>Seed Data</strong> • Firebase Firestore ready architecture
            </span>
            {resetSuccess && (
              <span className="text-emerald-400 font-bold flex items-center text-[11px] ml-2">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Data Reset to Default Seed!
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowArchModal(true)}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 text-slate-200 rounded-md font-medium text-[11px] transition-colors flex items-center space-x-1 cursor-pointer"
            >
              <Database className="w-3 h-3 text-indigo-300" />
              <span>Firebase Architecture</span>
            </button>

            <button
              onClick={handleResetData}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md font-medium text-[11px] transition-colors flex items-center space-x-1 cursor-pointer"
              title="Reset any edits back to original seed data"
            >
              <RotateCcw className="w-3 h-3 text-slate-400" />
              <span className="hidden md:inline">Reset Seed Data</span>
            </button>

            <button
              onClick={toggleRole}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md font-bold text-[11px] transition-colors cursor-pointer"
            >
              Toggle {isAdmin ? 'Student Mode' : 'Admin Mode'}
            </button>
          </div>
        </div>
      </aside>

      {/* Firebase Architecture Modal */}
      {showArchModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Firebase-Ready Architecture Overview</h3>
                  <p className="text-xs text-slate-500">First phase prototype structure & Firestore schema</p>
                </div>
              </div>
              <button
                onClick={() => setShowArchModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5">
                <h4 className="font-bold text-indigo-950 mb-1 flex items-center">
                  <ShieldCheck className="w-4 h-4 mr-1.5 text-indigo-600" />
                  Clean Repository Service Pattern
                </h4>
                <p className="text-indigo-900 leading-relaxed">
                  All components interact with <code className="bg-indigo-100 px-1 py-0.5 rounded font-mono text-[11px]">DataService</code>, keeping UI components decoupled from storage mechanisms. Switching to live Firestore collections takes zero UI refactoring.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2">Firestore Collections Mapped in Phase 1:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-indigo-600">courses/{'{courseId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Faculty, attempt, validity, partner prices & MRP</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-purple-600">combos/{'{comboId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Multi-subject bundles with high discount savings</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-emerald-600">faculties/{'{facultyId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Educator credentials, subjects & biography</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-amber-600">providers/{'{providerId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Authorized academies, contact & fulfillment rules</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-sky-600">orders/{'{orderId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Student purchases, shipping address & license tracking</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    <span className="font-bold text-rose-600">users/{'{userId}'}</span>
                    <p className="text-slate-500 font-sans text-[11px] mt-0.5">Student and Admin user role accounts</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <h4 className="font-bold text-slate-800 mb-1.5">Next Phase Ready:</h4>
                <ul className="space-y-1 text-slate-600 list-disc list-inside">
                  <li>Connecting live Firebase project & automated Firestore synchronization</li>
                  <li>Live payment gateway integration (Razorpay / Stripe)</li>
                  <li>Automated LMS key provisioning webhooks</li>
                  <li>Real-time WhatsApp & Email dispatch notifications</li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowArchModal(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Got It, Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
