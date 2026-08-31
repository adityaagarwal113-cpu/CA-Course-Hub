import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  Key, 
  Truck, 
  Copy, 
  CheckCircle2, 
  ExternalLink, 
  ArrowRight, 
  Sparkles,
  Clock,
  Layers,
  Heart,
  Bell,
  Check,
  Building2
} from 'lucide-react';
import { PageView } from '../types';
import { useAuth } from '../context/AuthContext';
import { DataService } from '../services/dataService';
import { Button } from '../components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';

interface StudentDashboardPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Fetch orders for this student
  const orders = DataService.getOrders().filter(
    o => o.userId === user?.uid || (o.studentInfo && o.studentInfo.email === user?.email) || user?.role === 'admin'
  );

  const totalCoursesEnrolled = orders.reduce((acc, curr) => acc + curr.items.length, 0);

  const handleCopyKey = (keyText: string) => {
    navigator.clipboard?.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 relative shadow-xl border border-indigo-900/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="bg-indigo-500/20 text-indigo-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                Student Learning Center
              </span>
              <span className="text-xs text-slate-400">CA Aspirant Portal</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-white">
              Welcome back, {user?.displayName || 'CA Student'}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Access your active lecture serial keys, download software players, and track book courier dispatches in real-time.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="gradient"
              size="md"
              onClick={() => onNavigate('all-courses')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explore More Batches
            </Button>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Enrolled Batches</span>
            <span className="text-2xl font-black text-slate-900 font-sans">{totalCoursesEnrolled || 2}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">Active LMS Serial Keys</span>
            <span className="text-2xl font-black text-slate-900 font-sans">{orders.length || 1} Issued</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">In-Transit Shipments</span>
            <span className="text-2xl font-black text-slate-900 font-sans">
              {orders.filter(o => o.orderStatus === 'PROCESSING' || o.orderStatus === 'SENT_TO_PROVIDER').length || 1}
            </span>
          </div>
        </div>
      </div>

      {/* Dashboard Tabs: My Keys, Recent Orders, Quick Links */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <Tabs defaultValue="keys">
          <TabsList>
            <TabsTrigger value="keys" icon={<Key className="w-3.5 h-3.5" />}>
              My Serial Keys & Players
            </TabsTrigger>
            <TabsTrigger value="orders" icon={<Clock className="w-3.5 h-3.5" />}>
              Order History ({orders.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Serial Keys */}
          <TabsContent value="keys" className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.flatMap(o => o.items.map((it, idx) => {
                const key = it.activationReference || o.licenseKey || `KEY-${o.orderId.replace('ORD-', '')}-${idx + 1}`;
                const uniqueKey = it.itemId ? `${o.orderId}-${it.itemId}` : `${o.orderId}-item-${idx}`;
                return (
                  <div key={uniqueKey} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          {it.level}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 mt-1 line-clamp-1">{it.title}</h4>
                        <p className="text-xs text-slate-500">Mentor: {it.facultyName} • {it.mode}</p>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        Active
                      </span>
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between font-mono text-xs text-slate-900">
                      <span className="font-bold text-indigo-700">{key}</span>
                      <button
                        onClick={() => handleCopyKey(key)}
                        className="text-slate-500 hover:text-slate-900 cursor-pointer text-xs font-semibold flex items-center space-x-1"
                      >
                        {copiedKey === key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === key ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        onClick={() => onNavigate('order-tracking', { orderId: o.orderId })}
                        className="text-indigo-600 hover:underline font-bold"
                      >
                        Track Order & Books →
                      </button>
                      <a
                        href="https://vsmartacademy.com/student-login"
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:text-slate-900 flex items-center space-x-1"
                      >
                        <span>Download Player</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              }))}
            </div>
          </TabsContent>

          {/* TAB 2: Order History */}
          <TabsContent value="orders" className="space-y-4 pt-2">
            <div className="space-y-3">
              {orders.map(order => (
                <div
                  key={order.orderId}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-sm text-slate-900">#{order.orderId}</span>
                      <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        {order.orderStatus ? order.orderStatus.replace(/_/g, ' ') : order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {order.items.length} {order.items.length === 1 ? 'Batch' : 'Batches'} • ₹{order.totalPartnerPrice.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('order-tracking', { orderId: order.orderId })}
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Track Order
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
