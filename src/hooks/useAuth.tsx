import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../services/api';
import { onAuthStateChanged } from 'firebase/auth';

interface User {
  uid: string;
  id: string;
  email: string;
  name: string;
  role: 'patient' | 'doctor' | 'nurse' | 'vendor';
}

interface AuthContextType {
  user: User | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken();
          const res = await fetch('/api/auth/profile/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const profile = await res.json();
            setUser({ ...profile, uid: firebaseUser.uid, id: firebaseUser.uid });
          }
        } catch (e) {
          console.error("Failed to fetch profile", e);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (token: string, userData: any) => {
    // Firebase handles token storage via IndexedDB automatically
    // But we update the local state for immediate feedback
    setUser(userData);
  };

  const logout = () => {
    auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
