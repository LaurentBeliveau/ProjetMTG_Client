import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

// Test user credentials
const TEST_USER = {
  email: 'test@example.com',
  password: 'test123',
  user: {
    id: '1',
    email: 'test@example.com',
    username: 'TestPlayer',
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('@user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check credentials against test user
    if (email === TEST_USER.email && password === TEST_USER.password) {
      await AsyncStorage.setItem('@user', JSON.stringify(TEST_USER.user));
      setUser(TEST_USER.user);
      return { success: true };
    } else {
      return {
        success: false,
        error: 'Email ou mot de passe incorrect'
      };
    }
  };

  const loginAnonymous = async () => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const anonymousUser = {
      id: 'anonymous',
      username: 'Invité',
      isAnonymous: true,
    };

    await AsyncStorage.setItem('@user', JSON.stringify(anonymousUser));
    setUser(anonymousUser);
    return { success: true };
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('@user');
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const register = async (email, password, username) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // For now, just create a new user and log them in
    const newUser = {
      id: Date.now().toString(),
      email,
      username,
    };

    await AsyncStorage.setItem('@user', JSON.stringify(newUser));
    setUser(newUser);
    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginAnonymous,
        logout,
        register,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
