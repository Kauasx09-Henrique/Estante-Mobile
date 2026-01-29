import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStorageData() {
      try {
        const storedUser = await AsyncStorage.getItem('@Marcador:user');
        const storedToken = await AsyncStorage.getItem('@Marcador:token');

        if (storedUser && storedToken) {
          api.defaults.headers.Authorization = `Bearer ${storedToken}`;
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.log("Erro ao carregar:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStorageData();
  }, []);

  async function signIn(email, senha) {
    const response = await api.post('/login', { email, senha });
    const { user, token } = response.data;
    api.defaults.headers.Authorization = `Bearer ${token}`;
    setUser(user);
    await AsyncStorage.setItem('@Marcador:user', JSON.stringify(user));
    await AsyncStorage.setItem('@Marcador:token', token);
  }

  async function signOut() {
    setUser(null);

    try {
      await AsyncStorage.multiRemove(['@Marcador:user', '@Marcador:token']);
      api.defaults.headers.Authorization = null;
    } catch (error) {
      console.log("Erro ao limpar cache:", error);
    }
  }

  async function updateUser(userData) {
    setUser(userData);
    await AsyncStorage.setItem('@Marcador:user', JSON.stringify(userData));
  }

  return (
    <AuthContext.Provider value={{ signed: !!user, user, loading, signIn, signOut, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);