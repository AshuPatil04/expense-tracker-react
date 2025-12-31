import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (data: { username: string; email?: string }) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const current = authService.getCurrentUser();
    setUser(current);
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const res: AuthResponse = await authService.login(username, password);
    localStorage.setItem('token', res.token); 
    setUser(res.user);
    navigate('/dashboard', { replace: true });
  };

  const register = async (data: { username: string; email?: string }) => {
    const res: AuthResponse = await authService.register(data);
    localStorage.setItem('token', res.token); 
    setUser(res.user);
    navigate('/dashboard', { replace: true });
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    navigate('/login', { replace: true });
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    loading,
  };

  if (loading) {
    return (
      <div className="center" style={{ minHeight: '100vh' }}>
        <div className="card">
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
