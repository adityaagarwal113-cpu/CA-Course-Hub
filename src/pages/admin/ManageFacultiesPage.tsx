import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  X, 
  ArrowLeft,
  Award,
  GraduationCap
} from 'lucide-react';
import { PageView, Faculty, CALevel } from '../../types';
import { DataService } from '../../services/dataService';

interface ManageFacultiesPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageFacultiesPage: React.FC<ManageFacultiesPageProps> = ({ onNavigate }) => {
  const [faculties, setFaculties] = useState<Faculty[]>(DataService.getFaculties());
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);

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

  const refreshFaculties = () => {
    setFaculties(DataService.getFaculties());
  };

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setFormData({
      facultyName: '',
      designation: 'FCA / Senior Faculty',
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
    setModalOpen(true);
  };

  const handleOpenEdit = (f: Faculty) => {
    setEditingFaculty(f);
    setFormData(f);
    setSubjectsInput(f.subjects.join(', '));
    setModalOpen(true);
  };

  const handleDelete = (fId: string) => {
    if (window.confirm('Delete this faculty member?')) {
      DataService.deleteFaculty(fId);
      refreshFaculties();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const subjectsArr = subjectsInput.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      ...formData,
      subjects: subjectsArr,
    } as any;

    if (editingFaculty) {
      DataService.updateFaculty(editingFaculty.facultyId, payload);
    } else {
      DataService.addFaculty(payload);
    }

    setModalOpen(false);
    refreshFaculties();
  };

  const filteredFaculties = faculties.filter(f => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return f.facultyName.toLowerCase().includes(q) || f.subjects.some(s => s.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="inline-flex items-center space-x-1 text-xs font-bold text-slate-500 hover:text-indigo-600 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Suite</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            16. Manage Faculties
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Maintain educator directories, qualifications, subjects, and affiliated academy listings.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty Mentor</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search faculty name or subject..."
            className="w-full bg-slate-50 text-slate-900 pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:bg-white focus:outline-amber-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
        </div>
        <span className="text-xs font-bold text-slate-500">{filteredFaculties.length} Faculties</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Faculty Name & Bio</th>
                <th className="p-3.5">Designation</th>
                <th className="p-3.5">Subjects Taught</th>
                <th className="p-3.5">Affiliated Academy</th>
                <th className="p-3.5">Experience</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFaculties.map(f => (
                <tr key={f.facultyId} className="hover:bg-slate-50">
                  <td className="p-3.5 font-bold text-slate-900 max-w-xs">
                    <div className="flex items-center space-x-3">
                      <img src={f.imageUrl} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" />
                      <div>
                        <span className="block font-bold">{f.facultyName}</span>
                        <span className="text-[11px] text-slate-500 font-normal line-clamp-1">{f.description}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700">{f.designation}</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {f.subjects.map((sub, i) => (
                        <span key={i} className="bg-amber-50 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3.5 text-slate-700 font-medium">{f.providerName}</td>
                  <td className="p-3.5 text-slate-600">{f.experience}</td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(f)}
                      className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(f.facultyId)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <h3 className="text-lg font-black text-slate-900">
                {editingFaculty ? 'Edit Faculty Profile' : 'Add Faculty Member'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Faculty Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.facultyName}
                  onChange={e => setFormData({ ...formData, facultyName: e.target.value })}
                  placeholder="e.g. CA Praveen Sharma"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Designation / Title</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={e => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g. FCA, God of Accounting"
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Experience</label>
                  <input
                    type="text"
                    value={formData.experience}
                    onChange={e => setFormData({ ...formData, experience: e.target.value })}
                    placeholder="e.g. 20+ Years Experience"
                    className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Specialization Subjects (Comma separated)</label>
                <input
                  type="text"
                  required
                  value={subjectsInput}
                  onChange={e => setSubjectsInput(e.target.value)}
                  placeholder="Financial Reporting, Accounting Standards"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Affiliated Partner Academy</label>
                <input
                  type="text"
                  value={formData.providerName}
                  onChange={e => setFormData({ ...formData, providerName: e.target.value })}
                  placeholder="e.g. Aldine CA"
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Biography & Pedagogy</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 block">Profile Image URL</label>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-md shadow-amber-600/20"
                >
                  {editingFaculty ? 'Save Changes' : 'Add Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
