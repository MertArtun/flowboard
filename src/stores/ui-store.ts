import { create } from 'zustand';
import type { FilterState } from '@/types';

const DEFAULT_FILTER_STATE: FilterState = {
  search: '',
  assigneeIds: [],
  priorities: [],
  labelIds: [],
  dateRange: { start: null, end: null },
};

interface UIState {
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  activeModal: string | null;
  selectedTaskId: string | null;
  filterState: FilterState;

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveModal: (modal: string | null) => void;
  setSelectedTaskId: (taskId: string | null) => void;
  setFilterState: (filter: Partial<FilterState>) => void;
  resetFilters: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  activeModal: null,
  selectedTaskId: null,
  filterState: DEFAULT_FILTER_STATE,

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  setSidebarCollapsed: (collapsed) => {
    set({ sidebarCollapsed: collapsed });
  },

  toggleCommandPalette: () => {
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen }));
  },

  setCommandPaletteOpen: (open) => {
    set({ commandPaletteOpen: open });
  },

  setActiveModal: (modal) => {
    set({ activeModal: modal });
  },

  setSelectedTaskId: (taskId) => {
    set({ selectedTaskId: taskId });
  },

  setFilterState: (filter) => {
    set((state) => ({
      filterState: { ...state.filterState, ...filter },
    }));
  },

  resetFilters: () => {
    set({ filterState: DEFAULT_FILTER_STATE });
  },
}));

export { DEFAULT_FILTER_STATE };
