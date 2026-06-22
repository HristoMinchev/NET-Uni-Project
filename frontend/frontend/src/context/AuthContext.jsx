import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on startup
    const savedUser = localStorage.getItem('username');
    const token = localStorage.getItem('token');
    if (savedUser && token) {
      setUser({ username: savedUser });
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    const { token, username: returnedUsername } = response.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('username', returnedUsername);
    setUser({ username: returnedUsername });
  };

  const register = async (username, password) => {
    const response = await api.post('/auth/register', { username, password });
    const { token, username: returnedUsername } = response.data;

    localStorage.setItem('token', token);
    localStorage.setItem('username', returnedUsername);
    setUser({ username: returnedUsername });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);