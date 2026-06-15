import { create } from 'zustand';

interface AppStore {
  isDarkMode: boolean;
  unreadNotifications: number;
  isOnline: boolean;

  toggleDarkMode: () => void;
  setUnreadNotifications: (count: number) => void;
  decrementUnread: () => void;
  setOnline: (online: boolean) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  isDarkMode: false,
  unreadNotifications: 0,
  isOnline: true,

  toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),

  setUnreadNotifications: (count) => set({ unreadNotifications: count }),

  decrementUnread: () => {
    const current = get().unreadNotifications;
    if (current > 0) set({ unreadNotifications: current - 1 });
  },

  setOnline: (online) => set({ isOnline: online }),
}));
