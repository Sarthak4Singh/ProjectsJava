import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem('ai_resume_jwt') || '');
  const [loading, setLoading] = useState(true);

  const fetchWorkspace = useCallback(async () => {
    const savedToken = localStorage.getItem('ai_resume_jwt');
    if (!savedToken) {
      setUser(null);
      setResumes([]);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/users/data');
      setUser(data.user);
      setResumes(data.resumes || []);
    } catch {
      localStorage.removeItem('ai_resume_jwt');
      setToken('');
      setUser(null);
      setResumes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspace();
  }, [fetchWorkspace]);

  const login = async (email, password) => {
    const { data } = await api.post('/users/login', { email, password });
    localStorage.setItem('ai_resume_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    await fetchWorkspace();
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/users/register', { name, email, password });
    localStorage.setItem('ai_resume_jwt', data.token);
    setToken(data.token);
    setUser(data.user);
    await fetchWorkspace();
    return data;
  };

  const demoLogin = async () => {
    return login('demo@glbitm.ac.in', 'Demo@1234');
  };

  const logout = () => {
    localStorage.removeItem('ai_resume_jwt');
    setToken('');
    setUser(null);
    setResumes([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        resumes,
        setResumes,
        token,
        loading,
        login,
        register,
        demoLogin,
        logout,
        refreshWorkspace: fetchWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
