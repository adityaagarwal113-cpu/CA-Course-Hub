import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Search, 
  Download, 
  Eye, 
  ShoppingBag, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ExternalLink,
  LifeBuoy,
  CreditCard,
  DollarSign
} from 'lucide-react';
import { PageView, Order, SupportTicket } from '../../types';
import { DataService } from '../../services/dataService';

interface AdminStudentsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  searchEmail?: string;
}

export const AdminStudentsPage: React.FC<AdminStudentsPageProps> = ({ onNavigate, searchEmail }) => {
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState(searchEmail || '');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [studentOrders, setStudentOrders] = useState<Order[]>([]);
  const [studentTickets, setStudentTickets] = useState<SupportTicket[]>([]);

  const loadStudents = () => {
    const list = DataService.getAllStudents();
    setStudents(list);
    if (searchEmail) {
      const match = list.find(s => s.email.toLowerCase() === searchEmail.toLowerCase());
      if (match) handleSelectStudent(match);
    }
  };

  useEffect(() => {
    loadStudents();
    const unsub = DataService.subscribeToData(loadStudents);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [searchEmail]);

  const handleSelectStudent = (student: any) => {
    setSelectedStudent(student);
    const allOrders = DataService.getOrders();
    const studentOrd = allOrders.filter(o => 
      (o.studentEmail && o.studentEmail.toLowerCase() === student.email.toLowerCase()) ||
      (o.studentId && o.studentId === student.id)
    );
    setStudentOrders(studentOrd);

    const tickets = DataService.getStudentTickets(student.email);
    setStudentTickets(tickets);
  };

  const handleExportCsv = () => {
    const csv = DataService.exportStudentsToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `students-directory-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter(s => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.phone && s.phone.includes(q)) ||
        (s.city && s.city.toLowerCase().includes(q)) ||
        s.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalSpentAll = students.reduce((sum, s) => sum + s.totalSpent, 0);

  return (
    <div className="space-y-6">
      {/* Header & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Student Accounts & Directory</h2>
          <p className="text-xs text-slate-400">Search student records, track lifetime course enrollments, total spend, and linked support tickets.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Directory CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Registered Students</p>
            <p className="text-2xl font-black text-white">{students.length}</p>
          </div>
          <GraduationCap className="w-8 h-8 text-indigo-400/60" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Student Spend (LTV)</p>
            <p className="text-2xl font-black text-emerald-400">₹{totalSpentAll.toLocaleString('en-IN')}</p>
          </div>
          <DollarSign className="w-8 h-8 text-emerald-400/60" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg Spend Per Student</p>
            <p className="text-2xl font-black text-indigo-300">
              ₹{students.length > 0 ? Math.round(totalSpentAll / students.length).toLocaleString('en-IN') : 0}
            </p>
          </div>
          <CreditCard className="w-8 h-8 text-purple-400/60" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name, email, phone, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
          />
        </div>
        <p className="text-xs text-slate-400 hidden sm:block">Showing {filteredStudents.length} students</p>
      </div>

      {/* Students Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Student Profile</th>
                <th className="p-3.5">Contact Details</th>
                <th className="p-3.5">City</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5">Lifetime Spend</th>
                <th className="p-3.5">Active Courses</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredStudents.map(student => (
                <tr key={student.email} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-xs shrink-0">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-white">{student.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{student.id}</p>
                      </div>
                    </div>
                  </td>

                  <td className="p-3.5">
                    <p className="font-semibold text-slate-200">{student.email}</p>
                    <p className="text-[11px] text-slate-400">{student.phone || 'No mobile'}</p>
                  </td>

                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                      {student.city || 'India'}
                    </span>
                  </td>

                  <td className="p-3.5 font-bold text-white">
                    {student.totalOrders}
                  </td>

                  <td className="p-3.5 font-bold text-emerald-400">
                    ₹{student.totalSpent?.toLocaleString('en-IN')}
                  </td>

                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-[10px]">
                      {student.activeCourses} Active
                    </span>
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleSelectStudent(student)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-indigo-400" />
                      <span>View Profile</span>
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                    No student records match search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Details 360 View Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-sm">
                  {selectedStudent.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">{selectedStudent.name}</h3>
                  <p className="text-xs text-slate-400">{selectedStudent.email} • {selectedStudent.phone || 'No phone'}</p>
                </div>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                <p className="text-slate-500">Total Orders</p>
                <p className="text-lg font-black text-white">{selectedStudent.totalOrders}</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                <p className="text-slate-500">Total Spend</p>
                <p className="text-lg font-black text-emerald-400">₹{selectedStudent.totalSpent?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                <p className="text-slate-500">Active Courses</p>
                <p className="text-lg font-black text-indigo-300">{selectedStudent.activeCourses}</p>
              </div>
            </div>

            {/* Purchase History */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-300">Order History ({studentOrders.length})</p>
              <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                {studentOrders.map(order => (
                  <div key={order.orderId} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-300">{order.orderId}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-800 text-slate-300">{order.status}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{order.items.length} Course(s) • {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-white">₹{(order.finalPayableAmount || order.totalPartnerPrice)?.toLocaleString('en-IN')}</span>
                      <button 
                        onClick={() => {
                          setSelectedStudent(null);
                          onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: order.orderId });
                        }}
                        className="block text-[10px] text-indigo-400 hover:underline mt-0.5"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                ))}

                {studentOrders.length === 0 && (
                  <p className="text-slate-500 italic py-2">No past orders found for this student account.</p>
                )}
              </div>
            </div>

            {/* Support Tickets */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-300">Support Inquiries ({studentTickets.length})</p>
              <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                {studentTickets.map(ticket => (
                  <div key={ticket.id} className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-indigo-300">{ticket.ticketNumber}</span>
                      <p className="text-[11px] text-white font-medium">{ticket.subject}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">{ticket.status}</span>
                      <button
                        onClick={() => {
                          setSelectedStudent(null);
                          onNavigate(PageView.ADMIN_SUPPORT, { selectedTicketId: ticket.id });
                        }}
                        className="text-xs text-indigo-400 hover:underline"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))}

                {studentTickets.length === 0 && (
                  <p className="text-slate-500 italic py-2">No support inquiries on record.</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
