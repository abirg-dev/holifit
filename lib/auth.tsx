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
  user: { uid: string; email: string; displayName: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  resetData: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ uid: string; email: string; displayName: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load auth state from local storage on mount (keeping sessions local for now)
    const loadFromStorage = async () => {
      const storedUser = localStorage.getItem('mock_user');
      
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // Fetch real profile from DB
        try {
          const response = await fetch(`/api/user/profile?uid=${userData.uid}`);
          if (response.ok) {
            const { profile } = await response.json();
            if (profile) {
              // Convert DB field names (snake_case) to frontend (camelCase) if needed
              // The API returns the raw DB object
              setProfile({
                uid: profile.uid,
                email: profile.email,
                name: profile.name,
                onboardingComplete: profile.onboarding_complete,
                stats: profile.stats,
                goals: profile.goals
              });
            }
          }
        } catch (error) {
          console.error("Failed to fetch profile on load:", error);
        }
      }
      setLoading(false);
    };

    loadFromStorage();
  }, []);

  const signIn = async () => {
    setLoading(true);
    // Simulate Google Sign In
    const mockUser = {
      uid: 'mock-user-123',
      email: 'user@example.com',
      displayName: 'Vercel User'
    };
    
    setUser(mockUser);
    localStorage.setItem('mock_user', JSON.stringify(mockUser));

    // Get or create profile in DB
    try {
      const response = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: mockUser.uid,
          email: mockUser.email,
          name: mockUser.displayName
        })
      });
      
      if (response.ok) {
        const { profile } = await response.json();
        setProfile({
          uid: profile.uid,
          email: profile.email,
          name: profile.name,
          onboardingComplete: profile.onboarding_complete,
          stats: profile.stats,
          goals: profile.goals
        });
      }
    } catch (error) {
      console.error("Sign in profile sync error:", error);
    }
    setLoading(false);
  };

  const logout = async () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('mock_user');
    // We keep the profile in local storage for the next sign in, or we can clear it too
    router.push('/');
  };

  const resetData = async () => {
    if (!user) return;
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      name: user.displayName,
      onboardingComplete: false,
    };
    setProfile(newProfile);
    localStorage.setItem('mock_profile', JSON.stringify(newProfile));
    // Clear other stored data if any
    localStorage.removeItem('daily_logs');
    router.push('/onboarding');
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const response = await fetch(`/api/user/profile?uid=${user.uid}`);
      if (response.ok) {
        const { profile } = await response.json();
        if (profile) {
          setProfile({
            uid: profile.uid,
            email: profile.email,
            name: profile.name,
            onboardingComplete: profile.onboarding_complete,
            stats: profile.stats,
            goals: profile.goals
          });
        }
      }
    } catch (error) {
      console.error("Refresh profile error:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, logout, resetData, refreshProfile }}>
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

