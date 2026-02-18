"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getUser, setUser, logout as doLogout, User, getToken } from "@/lib/auth";
import { authApi } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  refreshUser: async () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const token = getToken();
      if (!token) {
        setUserState(null);
        return;
      }
      const res = await authApi.getProfile();
      const userData: User = res.data;
      setUser(userData);
      setUserState(userData);
    } catch {
      setUserState(getUser());
    }
  };

  useEffect(() => {
    const cachedUser = getUser();
    if (cachedUser) {
      setUserState(cachedUser);
    }
    refreshUser().finally(() => setIsLoading(false));
  }, []);

  const logout = () => {
    doLogout();
    setUserState(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
