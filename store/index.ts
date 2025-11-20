import { User } from '@/types';
import { AuthState } from '@/types/store';
import { create } from 'zustand';

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    setIsAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),
    user: null,
    setUser: (user: User) => set({ user }),
    clearUser: () => set({ user: null }),
}));