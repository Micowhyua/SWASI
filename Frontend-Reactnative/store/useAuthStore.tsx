// store/useAuthStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
  isLoggedIn: boolean;
  user: any | null;
  token: string | null;
  isLoading: boolean;
  loginSuccess: (user: any, token: string) => void;
  logout: () => void;
  checkPersistedAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  user: null,
  token: null,
  isLoading: true, // Untuk mencegah flash screen saat cek token

  loginSuccess: (user, token) => set({ isLoggedIn: true, user, token, isLoading: false }),
  
  logout: async () => {
    await SecureStore.deleteItemAsync('userToken');
    await SecureStore.deleteItemAsync('userData');
    set({ isLoggedIn: false, user: null, token: null, isLoading: false });
  },

  checkPersistedAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const userData = await SecureStore.getItemAsync('userData');
      
      if (token && userData) {
        set({ isLoggedIn: true, token, user: JSON.parse(userData), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  }
}));