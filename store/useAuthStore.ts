import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthState } from 'types/types';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLogined: false,
      login: () => set({ isLogined: true }),
      logout: () => set({ isLogined: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

