import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  X, 
  ArrowLeft,
  Award,
  GraduationCap,
  CheckCircle2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { PageView, Faculty, CALevel } from '../../types';
import { DataService } from '../../services/dataService';
import { AuditService } from '../../services/auditService';

interface ManageFacultiesPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageFacultiesPage: React.FC<ManageFacultiesPageProps> = ({ onNavigate }) => {
  const [faculties, setFaculties] = useState<Faculty[]>(DataService.getFaculties());
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [formData, setFormData] = useState<Partial<Faculty>>({
    facultyName: '',
    designation: 'FCA / Senior CA Mentor',
    subjects: ['Financial Reporting'],
    levels: ['CA Final'],
    experience: '15+ Years Experience',
    providerName: 'Partner Academy',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    popularCoursesCount: 4,
    active: true,
  });

  const [subjectsInput, setSubjectsInput] = useState('');
  const [levelsInput, setLevelsInput] = useState('');

  const refreshFaculties = () => {
    setFaculties(DataService.getFaculties());
  };

  useEffect(() => {
    const unsub = DataService.subscribeToData(refreshFaculties);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setFormData({
      facultyName: '',
      designation: 'FCA / Senior CA Mentor',
      subjects: ['Financial Reporting'],
      levels: ['CA Final'],
      experience: '12+ Years Experience',
      providerName: 'Partner Academy',
      description: 'Dedicated educator specializing in conceptual clarity and exam-oriented problem solving.',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      popularCoursesCount: 3,
      active: true,
    });
    setSubjectsInput('Financial Reporting');
    setLevelsInput('CA Final');
    setModalOpen(true);
  };

  const handleOpenEdit = (f: Faculty) => {
    setEditingFaculty(f);
    setFormData(f);
    setSubjectsInput(f.subjects.join(', '));
    setLevelsInput((f.levels || []).join(', '));
    setModalOpen(true);
  };

  const handleToggleActive = (f: Faculty) => {
    const next = !f.active;
    DataService.updateFaculty(f.facultyId, { active: next });
    refreshFaculties();
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: next ? 'FACULTY_ACTIVATED' : 'FACULTY_DEACTIVATED',
      entityType: 'FACULTY',
      entityId: f.facultyId,
      details: `Faculty ${f.facultyName} active state changed to ${next}`
    });
    showNotification(`Faculty marked as ${next ? 'Active' : 'Inactive'}.`);
  };

  const handleDelete = (fId: string) => {
    if (window.confirm('Are you sure you want to remove this faculty member from the directory?')) {
      DataService.deleteFaculty(fId);
      refreshFaculties();
      AuditService.logAudit({
        actorId: 'admin_1',
        actorName: 'Administrator',
        actorRole: 'SUPER_ADMIN',
        action: 'FACULTY_DELETED',
        entityType: 'FACULTY',
        entityId: fId,
        details: `Deleted faculty ${fId}`
      });
      showNotification('Faculty member deleted.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const subjectsArr = subjectsInput.split(',').map(s => s.trim()).filter(Boolean);
    const levelsArr = levelsInput.split(',').map(s => s.trim()).filter(Boolean) as CALevel[];
    
    const payload = {
      ...formData,
      subjects: subjectsArr,
      levels: levelsArr.length > 0 ? levelsArr : ['CA Final'],
    } as any;

    if (editingFaculty) {
      DataService.updateFaculty(editingFaculty.facultyId, payload);
      showNotification('Faculty record updated.');
    } else {
      DataService.addFaculty(payload);
      showNotification('New faculty mentor registered.');
    }

    setModalOpen(false);
    refreshFaculties();
  };

  const filteredFaculties = useMemo(() => {
    return faculties.filter(f => {
      if (search.trim()) {
        const q = search.toLowerCase();
        return f.facultyName.toLowerCase().includes(q) || 
               f.subjects.some(s => s.toLowerCase().includes(q)) ||
               f.providerName?.toLowerCase().includes(q);
      }
      return true;
    });
  }, [faculties, search]);

  const totalPages = Math.ceil(filteredFaculties.length / itemsPerPage) || 1;
  const paginatedFaculties = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredFaculties.slice(start, start + itemsPerPage);
  }, [filteredFaculties, currentPage]);

  return (
    <div className="space-y-6">
      {/* Feedback Toast */}
      {feedbackMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center space-x-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Faculty & Mentor Directory</h2>
          <p className="text-xs text-slate-400">
            Manage educators, qualifications, taught subjects, affiliations, and instructor profiles.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty Mentor</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search faculty name, subject, or academy..."
            className="w-full bg-slate-950/70 border border-slate-700 text-white pl-9 pr-4 py-2 rounded-xl text-xs focus:border-indigo-500 focus:outline-hidden"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-400">{filteredFaculties.length} Faculty Members</span>
      </div>

      {/* Faculty Cards / Table Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {paginatedFaculties.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800">
            No faculty members found matching your search.
          </div>
        ) : (
          paginatedFaculties.map(f => (
            <div 
              key={f.facultyId} 
              className={`bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all ${
                !f.active ? 'opacity-60' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={f.imageUrl} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 bg-slate-800 shrink-0" 
                    />
                    <div>
                      <h4 className="font-bold text-white text-xs">{f.facultyName}</h4>
                      <p className="text-[11px] text-indigo-400 font-medium">{f.designation}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleActive(f)}
                    className={`p-1 rounded-lg cursor-pointer ${
                      f.active ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-slate-500 hover:bg-slate-800'
                    }`}
                    title={f.active ? 'Deactivate' : 'Activate'}
                  >
                    {f.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2">{f.description}</p>

                <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[11px]">
                  <div className="flex flex-wrap gap-1">
                    {f.subjects.map((sub) => (
                      <span key={`${f.facultyId}-sub-${sub}`} className="bg-indigo-950/60 text-indigo-300 border border-indigo-800/40 px-2 py-0.5 rounded text-[10px] font-medium">
                        {sub}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-slate-400 text-[10px] pt-1">
                    <span>{f.providerName || 'Independent'}</span>
                    <span>{f.experience || '10+ Yrs'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-1.5 pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => handleOpenEdit(f)}
                  className="p-1.5 text-indigo-400 hover:bg-indigo-500/10 rounded-lg cursor-pointer transition-colors text-xs font-semibold flex items-center space-x-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(f.facultyId)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors text-xs font-semibold flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, filteredFaculties.length)}</strong> of <strong>{filteredFaculties.length}</strong> faculties
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 py-1 font-semibold text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Faculty Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                {editingFaculty ? 'Edit Faculty Record' : 'Add New Faculty Mentor'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Faculty Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.facultyName}
                  onChange={e => setFormData({ ...formData, facultyName: e.target.value })}
                  placeholder="e.g. CA Praveen Sharma"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={e => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g. FCA, Gold Medalist"
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300 block">Experience</label>
                  <input
                    type="text"
                    value={formData.experience}
                    onChange={e => setFormData({ ...formData, experience: e.target.value })}
                    placeholder="e.g. 15+ Years"
                    className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Subjects Taught (Comma-separated) *</label>
                <input
                  type="text"
                  required
                  value={subjectsInput}
                  onChange={e => setSubjectsInput(e.target.value)}
                  placeholder="e.g. Financial Reporting, AFM"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Affiliated Academy / Provider</label>
                <input
                  type="text"
                  value={formData.providerName}
                  onChange={e => setFormData({ ...formData, providerName: e.target.value })}
                  placeholder="e.g. Aldine CA / VSmart Academy"
                  className="w-full bg-slate-950 text-white p-2.5 rounded-xl border border-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Bio / Teaching Highlights</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short background summary, credentials, and achievements..."
                  className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Profile Image URL</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-700"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl cursor-pointer hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer"
                >
                  {editingFaculty ? 'Save Record' : 'Register Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
