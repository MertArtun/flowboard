import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Board, Column } from '@/types';
import { createId } from '@/lib/id';
import { STORAGE_KEYS } from '@/lib/storage';

interface BoardState {
  boards: Board[];
  columns: Column[];

  // Board actions
  addBoard: (board: Omit<Board, 'id' | 'createdAt' | 'updatedAt'>) => Board;
  updateBoard: (id: string, updates: Partial<Omit<Board, 'id' | 'createdAt'>>) => void;
  deleteBoard: (id: string) => void;

  // Column actions
  addColumn: (column: Omit<Column, 'id'>) => Column;
  updateColumn: (id: string, updates: Partial<Omit<Column, 'id'>>) => void;
  removeColumn: (id: string) => void;
  reorderColumns: (boardId: string, columnIds: string[]) => void;

  // Selectors
  getBoardsByProjectId: (projectId: string) => Board[];
  getColumnsByBoardId: (boardId: string) => Column[];
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      boards: [],
      columns: [],

      addBoard: (boardData) => {
        const now = new Date().toISOString();
        const board: Board = {
          ...boardData,
          id: createId(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          boards: [...state.boards, board],
        }));
        return board;
      },

      updateBoard: (id, updates) => {
        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === id
              ? { ...b, ...updates, updatedAt: new Date().toISOString() }
              : b
          ),
        }));
      },

      deleteBoard: (id) => {
        set((state) => ({
          boards: state.boards.filter((b) => b.id !== id),
          columns: state.columns.filter((c) => c.boardId !== id),
        }));
      },

      addColumn: (columnData) => {
        const column: Column = {
          ...columnData,
          id: createId(),
        };
        set((state) => ({
          columns: [...state.columns, column],
        }));
        return column;
      },

      updateColumn: (id, updates) => {
        set((state) => ({
          columns: state.columns.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      removeColumn: (id) => {
        set((state) => ({
          columns: state.columns.filter((c) => c.id !== id),
        }));
      },

      reorderColumns: (boardId, columnIds) => {
        set((state) => ({
          columns: state.columns.map((c) => {
            if (c.boardId !== boardId) {
              return c;
            }
            const newOrder = columnIds.indexOf(c.id);
            return newOrder !== -1 ? { ...c, order: newOrder } : c;
          }),
        }));
      },

      getBoardsByProjectId: (projectId) => {
        return get().boards.filter((b) => b.projectId === projectId);
      },

      getColumnsByBoardId: (boardId) => {
        return get()
          .columns.filter((c) => c.boardId === boardId)
          .sort((a, b) => a.order - b.order);
      },
    }),
    {
      name: STORAGE_KEYS.BOARDS,
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => undefined,
          removeItem: () => undefined,
        };
      }),
      skipHydration: true,
    }
  )
);
