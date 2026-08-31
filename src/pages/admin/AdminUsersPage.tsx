import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Plus, 
  ShieldCheck, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  Clock,
  ShieldAlert
} from 'lucide-react';
import { AdminUser, AdminRole, PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminUsersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('ORDER_MANAGER');
  const [active, setActive] = useState(true);

  const loadAdmins = () => {
    const list = DataService.getAdminUsers();
    setAdminUsers(list);
  };

  useEffect(() => {
    loadAdmins();
    const unsub = DataService.subscribeToData(loadAdmins);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setRole('ORDER_MANAGER');
    setActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (admin: AdminUser) => {
    setEditingUser(admin);
    setName(admin.name);
    setEmail(admin.email);
    setRole(admin.role);
    setActive(admin.active);
    setIsModalOpen(true);
  };

  const handleSaveAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingUser) {
      DataService.updateAdminUser(editingUser.id, {
        name,
        email,
        role,
        active
      });
    } else {
      DataService.createAdminUser({
        name,
        email,
        role,
        active
      });
    }

    setIsModalOpen(false);
    loadAdmins();
  };

  const handleDeleteAdmin = (id: string) => {
    if (adminUsers.length <= 1) {
      alert('Cannot delete the sole remaining administrator.');
      return;
    }
    if (window.confirm('Revoke and delete this admin user account?')) {
      DataService.deleteAdminUser(id);
      loadAdmins();
    }
  };

  const handleToggleActive = (admin: AdminUser) => {
    DataService.updateAdminUser(admin.id, {
      active: !admin.active
    });
    loadAdmins();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Admin Users & RBAC Permissions</h2>
          <p className="text-xs text-slate-400">Manage internal operator accounts, assign granular role boundaries, and control workspace privileges.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Admin User</span>
        </button>
      </div>

      {/* Admin Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="p-3.5">Admin Profile</th>
              <th className="p-3.5">Email Address</th>
              <th className="p-3.5">Assigned Role (RBAC)</th>
              <th className="p-3.5">Last Login</th>
              <th className="p-3.5">Account Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {adminUsers.map(admin => (
              <tr key={admin.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs">
                      {admin.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-white">{admin.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{admin.id}</p>
                    </div>
                  </div>
                </td>

                <td className="p-3.5 text-slate-200">
                  {admin.email}
                </td>

                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                    admin.role === 'SUPER_ADMIN' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                    admin.role === 'FINANCE_MANAGER' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                    admin.role === 'ORDER_MANAGER' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {admin.role.replace('_', ' ')}
                  </span>
                </td>

                <td className="p-3.5 text-slate-400 text-[11px]">
                  {admin.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleDateString('en-IN') : 'Never'}
                </td>

                <td className="p-3.5">
                  <button
                    onClick={() => handleToggleActive(admin)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold transition-colors ${
                      admin.active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {admin.active ? 'Active' : 'Disabled'}
                  </button>
                </td>

                <td className="p-3.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditModal(admin)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                      title="Edit Admin"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {admin.role !== 'SUPER_ADMIN' && (
                      <button
                        onClick={() => handleDeleteAdmin(admin.id)}
                        className="p-1.5 bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg transition-colors"
                        title="Delete Admin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">{editingUser ? 'Edit Admin User' : 'Add Admin User'}</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveAdmin} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Operator Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rahul@cacoursehub.in"
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">RBAC Security Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden font-medium"
                >
                  <option value="SUPER_ADMIN">Super Administrator (Full Unrestricted Access)</option>
                  <option value="ADMIN">General Admin</option>
                  <option value="FINANCE_MANAGER">Finance Manager (Payments, Settlements, Refunds)</option>
                  <option value="ORDER_MANAGER">Order Manager (Fulfillment & UTRs)</option>
                  <option value="SUPPORT_MANAGER">Support Lead (Tickets & Students)</option>
                  <option value="CONTENT_MANAGER">Content Manager (Courses, Combos, Banners)</option>
                  <option value="PROVIDER_MANAGER">Provider Manager (Academies & Sync)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="adminActive"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-950 border-slate-700"
                />
                <label htmlFor="adminActive" className="text-slate-300 font-medium">
                  Active (Allowed to sign in to Admin Console)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/40"
                >
                  Save Admin User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
