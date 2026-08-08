import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, instantLoginUser, fetchMe, updateUserProfile } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('eventsphere_token') || null);
  const [loading, setLoading] = useState(true);

  // Load user profile on mount if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const data = await fetchMe(token);
          setUser(data.user);
        } catch (err) {
          console.error('Failed to restore auth session:', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  // Login handler
  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    if (data.token) {
      localStorage.setItem('eventsphere_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // Instant passwordless login handler
  const instantLogin = async (email) => {
    const data = await instantLoginUser(email);
    if (data.token) {
      localStorage.setItem('eventsphere_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // Register handler
  const register = async (name, email, password, role = 'attendee') => {
    const data = await registerUser({ name, email, password, role });
    if (data.token) {
      localStorage.setItem('eventsphere_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  // Update profile name handler
  const updateProfile = async (newName) => {
    if (!token) throw new Error('Not authenticated.');
    const data = await updateUserProfile(newName, token);
    if (data.user) {
      setUser(data.user);
    }
    return data;
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('eventsphere_token');
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        instantLogin,
        register,
        updateProfile,
        logout,
        isAdmin,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
