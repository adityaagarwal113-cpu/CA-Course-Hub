import React, { useState, useEffect } from 'react';
import { 
  LifeBuoy, 
  Search, 
  Filter, 
  Send, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  Lock, 
  Tag, 
  ArrowRight,
  ExternalLink,
  ChevronRight,
  MessageSquare,
  Paperclip,
  Plus
} from 'lucide-react';
import { SupportTicket, TicketMessage, TicketStatus, TicketPriority, TicketCategory, PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminSupportPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  selectedTicketId?: string;
}

export const AdminSupportPage: React.FC<AdminSupportPageProps> = ({ onNavigate, selectedTicketId }) => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | TicketCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New ticket form state
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newOrderId, setNewOrderId] = useState('');
  const [newCategory, setNewCategory] = useState<TicketCategory>('SERIAL_KEY');
  const [newPriority, setNewPriority] = useState<TicketPriority>('MEDIUM');
  const [newSubject, setNewSubject] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const loadTickets = () => {
    const list = DataService.getSupportTickets();
    setTickets(list);
    if (selectedTicketId) {
      const found = list.find(t => t.id === selectedTicketId || t.ticketNumber === selectedTicketId);
      if (found) {
        setActiveTicket(found);
        return;
      }
    }
    if (!activeTicket && list.length > 0) {
      setActiveTicket(list[0]);
    } else if (activeTicket) {
      const refreshed = list.find(t => t.id === activeTicket.id);
      if (refreshed) setActiveTicket(refreshed);
    }
  };

  useEffect(() => {
    loadTickets();
    const unsub = DataService.subscribeToData(loadTickets);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [selectedTicketId]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;

    const senderName = user?.displayName || 'Support Team Lead';
    DataService.addTicketMessage(activeTicket.id, {
      senderId: user?.uid || 'admin',
      senderName,
      senderRole: isInternalNote ? 'admin' : 'support',
      message: replyText.trim(),
      isInternalNote
    });

    setReplyText('');
    loadTickets();
  };

  const handleUpdateStatus = (status: TicketStatus) => {
    if (!activeTicket) return;
    const adminName = user?.displayName || 'Admin';
    DataService.updateTicketStatus(activeTicket.id, status, user?.uid, adminName);
    loadTickets();
  };

  const handleUpdatePriority = (priority: TicketPriority) => {
    if (!activeTicket) return;
    DataService.updateTicketPriority(activeTicket.id, priority);
    loadTickets();
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentEmail || !newSubject || !newDescription) return;

    const created = DataService.createSupportTicket({
      studentId: `std_${newStudentEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
      studentName: newStudentName || 'Student',
      studentEmail: newStudentEmail,
      orderId: newOrderId || undefined,
      category: newCategory,
      priority: newPriority,
      subject: newSubject,
      description: newDescription
    });

    setCreateModalOpen(false);
    loadTickets();
    setActiveTicket(created);

    // Reset form
    setNewStudentName('');
    setNewStudentEmail('');
    setNewOrderId('');
    setNewSubject('');
    setNewDescription('');
  };

  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.studentName.toLowerCase().includes(q) ||
        t.studentEmail.toLowerCase().includes(q) ||
        (t.orderId && t.orderId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const openCount = tickets.filter(t => t.status === 'OPEN').length;
  const inProgressCount = tickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'WAITING_FOR_STUDENT').length;
  const resolvedCount = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div className="space-y-6">
      {/* Header with Stats & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Support & Inquiry Desk</h2>
          <p className="text-xs text-slate-400">Direct conversational support for student inquiries, player serial keys, and fulfillment help.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open New Ticket</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-950/30 border border-rose-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-rose-300 font-medium">Open Inquiries</p>
            <p className="text-2xl font-black text-rose-200">{openCount}</p>
          </div>
          <AlertCircle className="w-8 h-8 text-rose-400/60" />
        </div>

        <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-300 font-medium">In Progress</p>
            <p className="text-2xl font-black text-amber-200">{inProgressCount}</p>
          </div>
          <Clock className="w-8 h-8 text-amber-400/60" />
        </div>

        <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-300 font-medium">Resolved Tickets</p>
            <p className="text-2xl font-black text-emerald-200">{resolvedCount}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400/60" />
        </div>
      </div>

      {/* Split Pane Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden min-h-[600px] shadow-2xl">
        {/* Left List (5 Cols) */}
        <div className="lg:col-span-5 border-r border-slate-800/80 flex flex-col min-h-0 bg-slate-950/40">
          {/* Filters Bar */}
          <div className="p-3.5 border-b border-slate-800/80 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search ticket #, student, subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700/70 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                  statusFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                All ({tickets.length})
              </button>
              <button
                onClick={() => setStatusFilter('OPEN')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                  statusFilter === 'OPEN' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                Open ({openCount})
              </button>
              <button
                onClick={() => setStatusFilter('IN_PROGRESS')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                  statusFilter === 'IN_PROGRESS' ? 'bg-amber-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setStatusFilter('RESOLVED')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                  statusFilter === 'RESOLVED' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                Resolved
              </button>
            </div>
          </div>

          {/* Ticket Scroll List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 custom-scrollbar">
            {filteredTickets.map(ticket => {
              const isSelected = activeTicket?.id === ticket.id;
              const isOpen = ticket.status === 'OPEN';
              const isUrgent = ticket.priority === 'URGENT' || ticket.priority === 'HIGH';

              return (
                <div
                  key={ticket.id}
                  onClick={() => setActiveTicket(ticket)}
                  className={`p-3.5 cursor-pointer transition-all ${
                    isSelected ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : 'hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-indigo-300">{ticket.ticketNumber}</span>
                    <div className="flex items-center gap-1.5">
                      {isUrgent && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {ticket.priority}
                        </span>
                      )}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isOpen ? 'bg-rose-500/20 text-rose-300' :
                        ticket.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-white line-clamp-1 mb-0.5">{ticket.subject}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{ticket.description}</p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                    <span>{ticket.studentName}</span>
                    <span>{new Date(ticket.updatedAt).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
              );
            })}

            {filteredTickets.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-xs">
                No support tickets found matching active criteria.
              </div>
            )}
          </div>
        </div>

        {/* Right Conversation & Actions (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col min-h-0 bg-slate-900/60">
          {activeTicket ? (
            <>
              {/* Ticket Details Top Bar */}
              <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-bold text-white font-mono">{activeTicket.ticketNumber}</span>
                    <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-medium">
                      {activeTicket.category.replace('_', ' ')}
                    </span>
                    {activeTicket.orderId && (
                      <button
                        onClick={() => onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: activeTicket.orderId })}
                        className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-mono bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-800/40"
                      >
                        <span>Order #{activeTicket.orderId}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">{activeTicket.subject}</h3>
                  <p className="text-xs text-slate-400">
                    Student: <strong className="text-white">{activeTicket.studentName}</strong> ({activeTicket.studentEmail})
                  </p>
                </div>

                {/* Status / Priority Control Dropdowns */}
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <select
                    value={activeTicket.priority}
                    onChange={(e) => handleUpdatePriority(e.target.value as TicketPriority)}
                    className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent Priority</option>
                  </select>

                  <select
                    value={activeTicket.status}
                    onChange={(e) => handleUpdateStatus(e.target.value as TicketStatus)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border focus:outline-hidden ${
                      activeTicket.status === 'OPEN' ? 'bg-rose-950 border-rose-800 text-rose-300' :
                      activeTicket.status === 'RESOLVED' ? 'bg-emerald-950 border-emerald-800 text-emerald-300' :
                      'bg-amber-950 border-amber-800 text-amber-300'
                    }`}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="WAITING_FOR_STUDENT">Waiting for Student</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              {/* Message Thread Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
                {activeTicket.messages.map(msg => {
                  const isStudent = msg.senderRole === 'student';
                  const isInternal = msg.isInternalNote;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isStudent ? 'items-start' : 'items-end'}`}
                    >
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1 px-1">
                        <span className="font-semibold">{msg.senderName}</span>
                        {isInternal && (
                          <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-bold text-[9px] flex items-center gap-1 border border-amber-500/30">
                            <Lock className="w-2.5 h-2.5" />
                            <span>INTERNAL NOTE</span>
                          </span>
                        )}
                        <span>{new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      <div className={`p-3.5 rounded-2xl max-w-lg text-xs leading-relaxed ${
                        isInternal ? 'bg-amber-950/40 border border-amber-800/60 text-amber-100 rounded-tr-xs' :
                        isStudent ? 'bg-slate-800 text-slate-100 rounded-tl-xs' :
                        'bg-indigo-600 text-white rounded-tr-xs shadow-md shadow-indigo-950/50'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSendReply} className="p-3.5 border-t border-slate-800 bg-slate-950/70 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        !isInternalNote ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Public Student Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(true)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                        isInternalNote ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Internal Team Note</span>
                    </button>
                  </div>

                  {activeTicket.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus('RESOLVED')}
                      className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Ticket Resolved</span>
                    </button>
                  )}
                </div>

                <div className="relative">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={isInternalNote ? "Write an internal team note (visible only to admins)..." : "Write a helpful reply to the student..."}
                    className={`w-full p-3 rounded-xl text-xs text-white focus:outline-hidden transition-colors ${
                      isInternalNote ? 'bg-amber-950/20 border border-amber-800/60 focus:border-amber-500' : 'bg-slate-900 border border-slate-700 focus:border-indigo-500'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="absolute right-2.5 bottom-3.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500 text-xs">
              <LifeBuoy className="w-12 h-12 text-slate-600 mb-2" />
              <p>Select a ticket from the left queue to view correspondence.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">Create Support Inquiry</h3>
              </div>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Student Name</label>
                  <input
                    type="text"
                    required
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="e.g. Pooja Agarwal"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Student Email</label>
                  <input
                    type="email"
                    required
                    value={newStudentEmail}
                    onChange={(e) => setNewStudentEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                  >
                    <option value="SERIAL_KEY">Serial Key</option>
                    <option value="PAYMENT_UTR">Payment / UTR</option>
                    <option value="COURSE_ACCESS">Course Access</option>
                    <option value="BOOK_DELIVERY">Book Delivery</option>
                    <option value="REFUND">Refund</option>
                    <option value="TECHNICAL">Technical Player</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TicketPriority)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Order ID (Optional)</label>
                  <input
                    type="text"
                    value={newOrderId}
                    onChange={(e) => setNewOrderId(e.target.value)}
                    placeholder="e.g. CA-2026-001"
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Subject</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Serial key activation issue on Google Drive player"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Inquiry Description</label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Explain student query details..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/40"
                >
                  Open Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
