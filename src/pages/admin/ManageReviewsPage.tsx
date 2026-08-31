import React, { useState, useEffect } from 'react';
import { PageView, CourseReview, ReviewStatus } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Star, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  MessageSquare, 
  ArrowLeft, 
  ShieldCheck, 
  Filter,
  Search
} from 'lucide-react';

interface ManageReviewsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageReviewsPage: React.FC<ManageReviewsPageProps> = ({ onNavigate }) => {
  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [search, setSearch] = useState('');

  const loadReviews = () => {
    setReviews(DataService.getReviews(filterStatus));
  };

  useEffect(() => {
    loadReviews();
    const unsub = DataService.subscribeToData?.(loadReviews);
    return () => {
      if (unsub) unsub();
    };
  }, [filterStatus]);

  const handleUpdateStatus = (reviewId: string, status: 'APPROVED' | 'REJECTED') => {
    DataService.updateReviewStatus(reviewId, status);
    loadReviews();
  };

  const handleDelete = (reviewId: string) => {
    if (confirm('Delete this review permanently?')) {
      DataService.deleteReview(reviewId);
      loadReviews();
    }
  };

  const filtered = reviews.filter(r => 
    r.productTitle.toLowerCase().includes(search.toLowerCase()) ||
    r.studentName.toLowerCase().includes(search.toLowerCase()) ||
    r.comment.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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
            <span className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
              <MessageSquare className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Review Moderation Center
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Audit student reviews, verify purchase links, and approve authentic feedback for marketplace listings.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'ALL' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({reviews.length})
          </button>
          <button
            onClick={() => setFilterStatus('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'PENDING' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending Review
          </button>
          <button
            onClick={() => setFilterStatus('APPROVED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'APPROVED' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilterStatus('REJECTED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === 'REJECTED' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rejected
          </button>
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search reviews..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filtered.map(r => (
          <div
            key={r.reviewId}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow transition flex flex-col md:flex-row md:items-start justify-between gap-4"
          >
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((starNum) => (
                    <Star
                      key={`${r.reviewId}-star-${starNum}`}
                      className={`w-4 h-4 ${starNum <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                    />
                  ))}
                </div>
                <span className="font-bold text-slate-900 text-sm">{r.title}</span>
                {r.isVerifiedPurchase && (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[11px] font-semibold rounded-md border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified Purchase
                  </span>
                )}
                <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${
                  r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                  r.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  Status: {r.status}
                </span>
              </div>

              <p className="text-slate-700 text-xs leading-relaxed mb-3">
                "{r.comment}"
              </p>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                <span>By: <strong className="text-slate-700">{r.studentName}</strong></span>
                <span>Course: <strong className="text-indigo-600">{r.productTitle}</strong></span>
                <span>Order Ref: <strong className="text-slate-700">{r.orderId}</strong></span>
                <span>Date: {new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
              {r.status !== 'APPROVED' && (
                <button
                  onClick={() => handleUpdateStatus(r.reviewId, 'APPROVED')}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1 shadow-sm"
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Approve
                </button>
              )}
              {r.status !== 'REJECTED' && (
                <button
                  onClick={() => handleUpdateStatus(r.reviewId, 'REJECTED')}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition flex items-center gap-1"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
              )}
              <button
                onClick={() => handleDelete(r.reviewId)}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
            <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-base">No reviews found</h3>
            <p className="text-slate-500 text-xs mt-1">There are no reviews matching the current filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};
