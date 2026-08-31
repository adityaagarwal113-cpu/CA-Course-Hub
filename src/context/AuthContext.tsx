import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, CALevel, AdminRole } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  adminRole: AdminRole;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isProvider: boolean;
  activeProviderId?: string;
  login: (email: string, role?: UserRole, providerId?: string, adminRole?: AdminRole) => void;
  register: (profile: Partial<UserProfile> & { email: string; displayName: string }) => void;
  logout: () => void;
  toggleRole: () => void;
  switchRole: (role: UserRole, providerId?: string, adminRole?: AdminRole) => void;
  setAdminRole: (adminRole: AdminRole) => void;
  setTargetLevel: (level: CALevel) => void;
  hasPermission: (requiredRole: AdminRole | AdminRole[]) => boolean;
}

const DEFAULT_STUDENT_USER: UserProfile = {
  uid: 'std_demo_1',
  email: 'adityaagarwal113@gmail.com',
  displayName: 'Aditya Agarwal (Student)',
  role: 'student',
  phone: '+91 98765 43210',
  targetLevel: 'CA Final',
  targetAttempt: 'May 2026',
  city: 'New Delhi',
  createdAt: '2026-01-10T10:00:00.000Z',
};

const DEFAULT_ADMIN_USER: UserProfile = {
  uid: 'adm_demo_1',
  email: 'admin@cacoursehub.in',
  displayName: 'Aditya Agarwal (Super Admin)',
  role: 'admin',
  phone: '+91 98765 43210',
  city: 'New Delhi',
  createdAt: '2026-01-01T10:00:00.000Z',
};

const DEFAULT_PROVIDER_USER: UserProfile = {
  uid: 'prov_usr_vsmart',
  email: 'partner@vsmartacademy.com',
  displayName: 'VSmart Academy Operations',
  role: 'provider',
  providerId: 'prov_vsmart',
  phone: '+91 88888 77777',
  city: 'Pune',
  createdAt: '2026-01-05T10:00:00.000Z',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('ca_hub_current_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_STUDENT_USER;
  });

  const [activeAdminRole, setActiveAdminRole] = useState<AdminRole>(() => {
    try {
      const saved = localStorage.getItem('ca_hub_active_admin_role');
      if (saved) return saved as AdminRole;
    } catch (e) {
      console.error(e);
    }
    return 'SUPER_ADMIN';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('ca_hub_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ca_hub_current_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('ca_hub_active_admin_role', activeAdminRole);
  }, [activeAdminRole]);

  const login = (email: string, role: UserRole = 'student', providerId?: string, adminRole: AdminRole = 'SUPER_ADMIN') => {
    if (role === 'admin' || email.toLowerCase().includes('admin')) {
      setUser({
        ...DEFAULT_ADMIN_USER,
        email,
        displayName: 'Marketplace Administrator'
      });
      setActiveAdminRole(adminRole);
    } else if (role === 'provider' || email.toLowerCase().includes('partner') || email.toLowerCase().includes('provider')) {
      setUser({
        ...DEFAULT_PROVIDER_USER,
        email,
        providerId: providerId || 'prov_vsmart',
        displayName: providerId === 'prov_aldine' ? 'Aldine CA Fulfillment' :
                     providerId === 'prov_bbvirtus' ? 'BB Virtuals Fulfillment' :
                     'VSmart Academy Operations'
      });
    } else {
      setUser({
        ...DEFAULT_STUDENT_USER,
        email,
        displayName: email.split('@')[0].toUpperCase() + ' (Student)'
      });
    }
  };

  const register = (profile: Partial<UserProfile> & { email: string; displayName: string }) => {
    const newUser: UserProfile = {
      uid: `usr_${Date.now()}`,
      email: profile.email,
      displayName: profile.displayName,
      role: profile.role || 'student',
      providerId: profile.providerId,
      phone: profile.phone || '+91 98765 43210',
      targetLevel: profile.targetLevel || 'CA Final',
      targetAttempt: profile.targetAttempt || 'Nov 2026',
      city: profile.city || 'Mumbai',
      createdAt: new Date().toISOString(),
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const switchRole = (newRole: UserRole, providerId: string = 'prov_vsmart', adminRole: AdminRole = 'SUPER_ADMIN') => {
    if (newRole === 'admin') {
      setUser(DEFAULT_ADMIN_USER);
      setActiveAdminRole(adminRole);
    } else if (newRole === 'provider') {
      setUser({
        ...DEFAULT_PROVIDER_USER,
        providerId,
        displayName: providerId === 'prov_aldine' ? 'Aldine CA Fulfillment' :
                     providerId === 'prov_bbvirtus' ? 'BB Virtuals Fulfillment' :
                     'VSmart Academy Operations'
      });
    } else {
      setUser(DEFAULT_STUDENT_USER);
    }
  };

  const toggleRole = () => {
    if (user?.role === 'student') {
      switchRole('admin');
    } else if (user?.role === 'admin') {
      switchRole('provider', 'prov_vsmart');
    } else {
      switchRole('student');
    }
  };

  const setAdminRole = (newRole: AdminRole) => {
    setActiveAdminRole(newRole);
  };

  const setTargetLevel = (level: CALevel) => {
    if (user) {
      setUser({ ...user, targetLevel: level });
    }
  };

  const hasPermission = (requiredRole: AdminRole | AdminRole[]): boolean => {
    if (!user || user.role !== 'admin') return false;
    if (activeAdminRole === 'SUPER_ADMIN') return true;
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(activeAdminRole) || requiredRole.includes('SUPER_ADMIN');
    }
    return activeAdminRole === requiredRole;
  };

  const role: UserRole = user?.role || 'student';
  const isAdmin = role === 'admin';
  const isProvider = role === 'provider';
  const isAuthenticated = user !== null;
  const activeProviderId = user?.providerId;

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        adminRole: activeAdminRole,
        isAuthenticated,
        isAdmin,
        isProvider,
        activeProviderId,
        login,
        register,
        logout,
        toggleRole,
        switchRole,
        setAdminRole,
        setTargetLevel,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}


