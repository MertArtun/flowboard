import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Member, Role } from '@/types';
import { createId } from '@/lib/id';
import { STORAGE_KEYS } from '@/lib/storage';

interface MemberState {
  members: Member[];

  // CRUD
  addMember: (member: Omit<Member, 'id' | 'createdAt'>) => Member;
  updateMember: (id: string, updates: Partial<Omit<Member, 'id' | 'createdAt'>>) => void;
  deleteMember: (id: string) => void;
  updateRole: (id: string, role: Role) => void;

  // Selectors
  getMemberById: (id: string) => Member | undefined;
}

export const useMemberStore = create<MemberState>()(
  persist(
    (set, get) => ({
      members: [],

      addMember: (memberData) => {
        const member: Member = {
          ...memberData,
          id: createId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          members: [...state.members, member],
        }));
        return member;
      },

      updateMember: (id, updates) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        }));
      },

      deleteMember: (id) => {
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
        }));
      },

      updateRole: (id, role) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, role } : m
          ),
        }));
      },

      getMemberById: (id) => {
        return get().members.find((m) => m.id === id);
      },
    }),
    {
      name: STORAGE_KEYS.MEMBERS,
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
