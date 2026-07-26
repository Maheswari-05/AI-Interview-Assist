import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserSettings } from '../types/index.js';

interface AuthContextType {
  user: User | null;
  settings: UserSettings;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  signup: (email: string, name: string, targetRole?: string) => Promise<void>;
  logout: () => void;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  loginAsDemo: () => void;
}

const defaultSettings: UserSettings = {
  userId: 'usr_demo123',
  darkMode: true,
  voiceEnabled: true,
  voiceSpeed: 1.0,
  autoAdvanceQuestions: false,
};

const AUTH_STORAGE_KEY = 'vivai_auth_session';
const SETTINGS_STORAGE_KEY = 'vivai_user_settings';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize from localStorage on mount
  useEffect(() => {
    const loadFromStorage = async () => {
      try {
        // Load auth session
        const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
        if (savedAuth) {
          const { user: savedUser, token: savedToken } = JSON.parse(savedAuth);
          setUser(savedUser);
          setToken(savedToken);

          // Load settings from backend if user exists
          if (savedUser?.id) {
            try {
              const response = await fetch(`/api/settings/${savedUser.id}`);
              const data = await response.json();
              if (data.settings) {
                setSettings(data.settings);
              }
            } catch (error) {
              console.warn('Failed to load settings from backend:', error);
              // Fall back to localStorage
              const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
              if (savedSettings) {
                setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
              }
            }
          }
        } else {
          // Load demo user as default
          setUser({
            id: 'usr_demo123',
            email: 'alex.dev@vivai.ai',
            name: 'Alex Mercer',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
            role: 'Full Stack Engineer',
            targetRole: 'AI Engineer',
            createdAt: new Date().toISOString(),
          });
          setToken('token_demo_valid');

          // Load user settings
          const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
          if (savedSettings) {
            setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
          }
        }
      } catch (error) {
        console.warn('Failed to load auth from storage:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFromStorage();
  }, []);

  useEffect(() => {
    // Apply dark mode class to root HTML
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.user) {
        const authSession = { user: data.user, token: data.token };
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
      }
    } catch (err) {
      console.warn('API auth failed, falling back to local user session:', err);
      const newUser = {
        id: `usr_${Date.now()}`,
        email,
        name: email.split('@')[0],
        targetRole: 'Software Engineer',
        createdAt: new Date().toISOString(),
      };
      const newToken = `token_${Date.now()}`;
      setUser(newUser);
      setToken(newToken);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: newUser, token: newToken }));
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, name: string, targetRole?: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, targetRole }),
      });
      const data = await res.json();
      if (data.user) {
        const authSession = { user: data.user, token: data.token };
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
      }
    } catch (err) {
      const newUser = {
        id: `usr_${Date.now()}`,
        email,
        name: name || email.split('@')[0],
        targetRole: targetRole || 'Software Engineer',
        createdAt: new Date().toISOString(),
      };
      const newToken = `token_${Date.now()}`;
      setUser(newUser);
      setToken(newToken);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: newUser, token: newToken }));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const loginAsDemo = () => {
    const demoUser = {
      id: 'usr_demo123',
      email: 'alex.dev@vivai.ai',
      name: 'Alex Mercer',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      targetRole: 'AI Engineer',
      createdAt: new Date().toISOString(),
    };
    const demoToken = 'token_demo_valid';
    setUser(demoUser);
    setToken(demoToken);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: demoUser, token: demoToken }));
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    try {
      setSettings((prev) => {
        const updated = { ...prev, ...newSettings };
        // Save to localStorage immediately
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });

      // Sync to backend
      if (user?.id) {
        try {
          const response = await fetch(`/api/settings/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSettings),
          });

          if (!response.ok) {
            console.warn('Failed to sync settings to backend');
          } else {
            const data = await response.json();
            if (data.settings) {
              setSettings(data.settings);
              localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(data.settings));
            }
          }
        } catch (error) {
          console.warn('Failed to sync settings to backend:', error);
        }
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        token,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
        updateSettings,
        loginAsDemo,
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
