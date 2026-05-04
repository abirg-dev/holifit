'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  uid: string;
  email: string;
  name?: string;
  onboardingComplete: boolean;
  stats?: any;
  goals?: any;
}

interface AuthContextType {
  user: { uid: string; email: string; name: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  resetData: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ uid: string; email: string; name: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load auth state from local storage on mount
    const loadFromStorage = async () => {
      const storedUser = localStorage.getItem('auth_user');
      
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // Fetch real profile from DB
        try {
          const response = await fetch(`/api/user/profile?uid=${userData.uid}`);
          if (response.ok) {
            const { profile: dbProfile } = await response.json();
            if (dbProfile) {
              setProfile({
                uid: dbProfile.uid,
                email: dbProfile.email,
                name: dbProfile.name,
                onboardingComplete: dbProfile.onboarding_complete,
                stats: dbProfile.stats,
                goals: dbProfile.goals
              });
            } else {
              // User exists in auth but not in DB yet (rare)
              setProfile({
                uid: userData.uid,
                email: userData.email,
                name: userData.name,
                onboardingComplete: false
              });
            }
          } else {
            throw new Error('Profile fetch failed');
          }
        } catch (error) {
          console.error("Failed to fetch profile on load:", error);
          // Fallback to local data if DB fails
          setProfile({
            uid: userData.uid,
            email: userData.email,
            name: userData.name,
            onboardingComplete: false
          });
        }
      }
      setLoading(false);
    };

    loadFromStorage();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');

      const loggedUser = {
        uid: data.user.uid,
        email: data.user.email,
        name: data.user.name
      };

      setUser(loggedUser);
      localStorage.setItem('auth_user', JSON.stringify(loggedUser));

      // Fetch profile
      await refreshProfile(loggedUser.uid);
      router.push(data.user.onboarding_complete ? '/dashboard' : '/onboarding');
    } catch (error: any) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');

      const newUser = {
        uid: data.user.uid,
        email: data.user.email,
        name: data.user.name
      };

      setUser(newUser);
      localStorage.setItem('auth_user', JSON.stringify(newUser));

      // Create initial profile in state
      setProfile({
        uid: newUser.uid,
        email: newUser.email,
        name: newUser.name,
        onboardingComplete: false
      });

      router.push('/onboarding');
    } catch (error: any) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('auth_user');
    router.push('/');
  };

  const resetData = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user.uid,
          email: user.email,
          name: user.name,
          onboarding_complete: false,
          stats: {},
          goals: {}
        })
      });
      
      if (response.ok) {
        const { profile: dbProfile } = await response.json();
        setProfile({
          uid: dbProfile.uid,
          email: dbProfile.email,
          name: dbProfile.name,
          onboardingComplete: dbProfile.onboarding_complete,
          stats: dbProfile.stats,
          goals: dbProfile.goals
        });
        router.push('/onboarding');
      }
    } catch (error) {
      console.error("Reset data error:", error);
    }
  };

  const refreshProfile = async (uid?: string) => {
    const userId = uid || user?.uid;
    if (!userId) return;
    try {
      const response = await fetch(`/api/user/profile?uid=${userId}`);
      if (response.ok) {
        const { profile: dbProfile } = await response.json();
        if (dbProfile) {
          setProfile({
            uid: dbProfile.uid,
            email: dbProfile.email,
            name: dbProfile.name,
            onboardingComplete: dbProfile.onboarding_complete,
            stats: dbProfile.stats,
            goals: dbProfile.goals
          });
        }
      }
    } catch (error) {
      console.error("Refresh profile error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, resetData, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

