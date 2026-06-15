import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/store-utils";

interface AppState {
  lastSyncAt: string;
  sidebarCollapsed: boolean;
  dealSidebarCollapsed: boolean;
  librarySidebarCollapsed: boolean;
  isSyncing: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setDealSidebarCollapsed: (collapsed: boolean) => void;
  setLibrarySidebarCollapsed: (collapsed: boolean) => void;
  syncWithAmo: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lastSyncAt: "2025-06-11T08:30:00",
      sidebarCollapsed: false,
      dealSidebarCollapsed: false,
      librarySidebarCollapsed: false,
      isSyncing: false,
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setDealSidebarCollapsed: (collapsed) => set({ dealSidebarCollapsed: collapsed }),
      setLibrarySidebarCollapsed: (collapsed) => set({ librarySidebarCollapsed: collapsed }),
      syncWithAmo: async () => {
        set({ isSyncing: true });
        await new Promise((r) => setTimeout(r, 1500));
        set({ isSyncing: false, lastSyncAt: new Date().toISOString() });
      },
    }),
    { name: STORAGE_KEYS.app, skipHydration: true }
  )
);
