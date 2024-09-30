import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { user, salinaToken } from "@/common/defaultValues";
import { IUser, IUserAccessToken } from "@/lib/types/IUser";
import { COMMON } from "@/common/common";

export interface StoreState {
  user: IUser;
  salinaToken: IUserAccessToken;
  setAccessToken: (value: IUserAccessToken) => void;
  removeAccessToken: () => void;
  setUser: (value: IUser) => void;
  removeUser: () => void;
}

export const useAuthStore = create<StoreState>()(
  persist(
    (set) => ({
      user,
      salinaToken,
      setAccessToken: (value: IUserAccessToken) => set({ salinaToken: value }),
      removeAccessToken: () => set({ salinaToken }),
      setUser: (value: IUser) => set({ user: value }),
      removeUser: () => set({ user }),
    }),
    {
      name: COMMON.USER,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
