import React, { useState } from 'react';
import { Share2, X, Copy, Check, MessageSquare, Send } from 'lucide-react';
import { Course, Combo } from '../types';
import { Button } from './ui/Button';

interface ShareModalProps {
  product: Course | Combo;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  product,
  isOpen,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const isCombo = 'comboId' in product;
  const productId = isCombo ? product.comboId : product.courseId;
  const productTitle = isCombo ? product.comboName : product.courseName;
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}?${isCombo ? 'comboId' : 'courseId'}=${productId}` : '';

  const shareText = `Check out "${productTitle}" by ${product.facultyName} on CA Course Hub! Authorized Partner Price: ₹${product.partnerPrice.toLocaleString('en-IN')} (Save ₹${product.discountAmount.toLocaleString('en-IN')}) - ${shareUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: productTitle,
          text: `Authorized CA Course with partner pricing: ₹${product.partnerPrice.toLocaleString('en-IN')}`,
          url: shareUrl
        });
      } catch (err) {
        // User cancelled or not supported
      }
    } else {
      handleCopy();
    }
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

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-zinc-900">Share with Friends</h3>
            <p className="text-xs text-zinc-500">Share course details and partner savings</p>
          </div>
        </div>

        <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-100 mb-5 text-xs space-y-1">
          <p className="font-semibold text-zinc-900">{productTitle}</p>
          <p className="text-zinc-500 text-[11px]">
            Faculty: <span className="text-zinc-800 font-medium">{product.facultyName}</span> • Partner Price: <span className="text-zinc-950 font-bold">₹{product.partnerPrice.toLocaleString('en-IN')}</span>
          </p>
        </div>

        <div className="space-y-3">
          {/* WhatsApp Direct Action */}
          <button
            onClick={handleWhatsApp}
            className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Share via WhatsApp</span>
          </button>

          {/* Copy Link Input Bar */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-zinc-100 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-600 select-all outline-none font-mono"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="shrink-0"
              leftIcon={copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>

          {/* Native Web Share fallback */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center space-x-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 py-2 px-4 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>More Share Options</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
