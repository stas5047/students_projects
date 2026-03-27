import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { registerApi, loginApi, getMeApi } from '@/api/auth.api';
import type { RegisterInput, LoginInput } from '@students-projects/shared';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  role: 'STUDENT' | 'TEACHER';
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  register: (data: RegisterInput) => Promise<void>;
  login: (data: LoginInput) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
      register: async (data) => {
        const { accessToken } = await registerApi(data);
        set({ token: accessToken });
        const profile = await getMeApi();
        set({
          user: {
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            role: profile.role,
          },
        });
      },
      login: async (data) => {
        const { accessToken } = await loginApi(data);
        set({ token: accessToken });
        const profile = await getMeApi();
        set({
          user: {
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            role: profile.role,
          },
        });
      },
    }),
    { name: 'auth' },
  ),
);
