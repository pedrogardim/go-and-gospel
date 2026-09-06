import { create } from "zustand";
import { AuthData, Session } from "../domain/Auth";

interface AuthState extends AuthData {
  isReady: boolean;
  setSession: (session: Session) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  isReady: false,
  setSession: (session) => set({ session, isReady: true }),
}));
