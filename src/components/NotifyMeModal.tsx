import React, { useState } from 'react';
import { Bell, X, CheckCircle2, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { Course, Combo, ProductAlert } from '../types';
import { DataService } from '../services/dataService';
import { Button } from './ui/Button';

interface NotifyMeModalProps {
  product: Course | Combo;
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
  defaultPhone?: string;
}

export const NotifyMeModal: React.FC<NotifyMeModalProps> = ({
  product,
  isOpen,
  onClose,
  defaultEmail = '',
  defaultPhone = ''
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [targetAttempt, setTargetAttempt] = useState('May 2027');
  const [alertType, setAlertType] = useState<'NEW_BATCH' | 'PRICE_DROP' | 'AVAILABILITY'>('NEW_BATCH');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const isCombo = 'comboId' in product;
  const productId = isCombo ? product.comboId : product.courseId;
  const productTitle = isCombo ? product.comboName : product.courseName;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setTimeout(() => {
      DataService.createProductAlert({
        studentId: email.trim(),
        studentEmail: email.trim(),
        studentPhone: phone.trim() || undefined,
        productId,
        productType: isCombo ? 'combo' : 'course',
        productTitle,
        alertType,
        targetAttempt
      });
      setLoading(false);
      setSubmitted(true);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 p-1.5 rounded-full hover:bg-zinc-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-zinc-900">Notify When Available</h3>
                <p className="text-xs text-zinc-500">Get an instant priority alert on release</p>
              </div>
            </div>

            <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100 text-xs">
              <p className="font-semibold text-zinc-800 line-clamp-1">{productTitle}</p>
              <p className="text-zinc-500 text-[11px] mt-0.5">
                Faculty: <span className="font-medium text-zinc-700">{product.facultyName}</span> • Level: <span className="font-medium text-zinc-700">{product.level}</span>
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">WhatsApp Mobile (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Target Attempt</label>
                  <select
                    value={targetAttempt}
                    onChange={e => setTargetAttempt(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs bg-white"
                  >
                    <option value="May 2027">May 2027</option>
                    <option value="Nov 2026">Nov 2026</option>
                    <option value="May 2026">May 2026</option>
                    <option value="Nov 2025">Nov 2025</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Alert Trigger</label>
                  <select
                    value={alertType}
                    onChange={e => setAlertType(e.target.value as any)}
                    className="w-full px-2.5 py-2 rounded-xl border border-zinc-200 focus:border-zinc-900 outline-none text-xs bg-white"
                  >
                    <option value="NEW_BATCH">Batch Launch</option>
                    <option value="PRICE_DROP">Price Drop</option>
                    <option value="AVAILABILITY">Stock Restock</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full justify-center font-bold"
                disabled={loading}
              >
                {loading ? 'Subscribing...' : 'Set Notification Alert'}
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-1.5 text-[11px] text-zinc-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>We never spam. You will only receive this specific alert.</span>
            </div>
          </form>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-xl text-zinc-900">Notification Alert Set!</h3>
              <p className="text-xs text-zinc-600 max-w-xs mx-auto">
                We will notify <span className="font-semibold text-zinc-900">{email}</span> as soon as this batch goes live.
              </p>
            </div>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="mx-auto"
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
