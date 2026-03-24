// ═══════════════════════════════════════════════════
//  全局状态管理 - Zustand stores
// ═══════════════════════════════════════════════════
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, DiagnosisSession, ChatMessage } from '../types/index';

// ─────────────────────────────────────────────────
// 问诊会话 Store
// ─────────────────────────────────────────────────
interface DiagnosisStoreState {
  sessions: DiagnosisSession[];
  activeSessionId: string | null;
  isLoading: boolean;
  createSession: (userId?: string) => string;
  addMessage: (sessionId: string, content: string, role: 'user' | 'assistant' | 'system') => void;
  setActiveSession: (sessionId: string) => void;
  setLoading: (loading: boolean) => void;
  deleteSession: (sessionId: string) => void;
  clearSessions: () => void;
}

export const useDiagnosisStore = create<DiagnosisStoreState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      isLoading: false,

      createSession: (userId = 'default-user') => {
        const sessionId = `session_${Date.now()}`;
        const newSession: DiagnosisSession = {
          id: sessionId,
          userId,
          messages: [
            {
              id: `msg_${Date.now()}`,
              role: 'system',
              content: '欢迎进行中医AI问诊。请描述您的主要症状。',
              timestamp: new Date(),
            },
          ],
          symptoms: [],
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          sessions: [...state.sessions, newSession],
          activeSessionId: sessionId,
        }));
        return sessionId;
      },

      addMessage: (sessionId: string, content: string, role: 'user' | 'assistant' | 'system') => {
        set((state) => {
          const updatedSessions = state.sessions.map((session) => {
            if (session.id === sessionId) {
              const newMessage: ChatMessage = {
                id: `msg_${Date.now()}`,
                role,
                content,
                timestamp: new Date(),
              };
              return {
                ...session,
                messages: [...session.messages, newMessage],
                updatedAt: new Date(),
              };
            }
            return session;
          });
          return { sessions: updatedSessions };
        });
      },

      setActiveSession: (sessionId: string) => {
        set({ activeSessionId: sessionId });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      deleteSession: (sessionId: string) => {
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== sessionId),
          activeSessionId: state.activeSessionId === sessionId ? null : state.activeSessionId,
        }));
      },

      clearSessions: () => {
        set({ sessions: [], activeSessionId: null });
      },
    }),
    {
      name: 'diagnosis-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─────────────────────────────────────────────────
// 用户 Store （用户信息 + 收藏）
// ─────────────────────────────────────────────────
interface UserStoreState {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
  toggleHerbBookmark: (herbId: string) => void;
  toggleFormulaBookmark: (formulaId: string) => void;
  toggleAcupointBookmark: (acupointId: string) => void;
  isHerbBookmarked: (herbId: string) => boolean;
  isFormulaBookmarked: (formulaId: string) => boolean;
  isAcupointBookmarked: (acupointId: string) => boolean;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set, get) => ({
      user: null,

      setUser: (user: User) => {
        set({ user });
      },

      clearUser: () => {
        set({ user: null });
      },

      toggleHerbBookmark: (herbId: string) => {
        set((state) => {
          if (!state.user) return state;
          const herbs = state.user.bookmarks.herbs;
          const updated = herbs.includes(herbId)
            ? herbs.filter((id) => id !== herbId)
            : [...herbs, herbId];
          return {
            user: {
              ...state.user,
              bookmarks: { ...state.user.bookmarks, herbs: updated },
            },
          };
        });
      },

      toggleFormulaBookmark: (formulaId: string) => {
        set((state) => {
          if (!state.user) return state;
          const formulas = state.user.bookmarks.formulas;
          const updated = formulas.includes(formulaId)
            ? formulas.filter((id) => id !== formulaId)
            : [...formulas, formulaId];
          return {
            user: {
              ...state.user,
              bookmarks: { ...state.user.bookmarks, formulas: updated },
            },
          };
        });
      },

      toggleAcupointBookmark: (acupointId: string) => {
        set((state) => {
          if (!state.user) return state;
          const acupoints = state.user.bookmarks.acupoints;
          const updated = acupoints.includes(acupointId)
            ? acupoints.filter((id) => id !== acupointId)
            : [...acupoints, acupointId];
          return {
            user: {
              ...state.user,
              bookmarks: { ...state.user.bookmarks, acupoints: updated },
            },
          };
        });
      },

      isHerbBookmarked: (herbId: string) => {
        return get().user?.bookmarks.herbs.includes(herbId) ?? false;
      },

      isFormulaBookmarked: (formulaId: string) => {
        return get().user?.bookmarks.formulas.includes(formulaId) ?? false;
      },

      isAcupointBookmarked: (acupointId: string) => {
        return get().user?.bookmarks.acupoints.includes(acupointId) ?? false;
      },
    }),
    {
      name: 'user-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─────────────────────────────────────────────────
// 搜索 Store
// ─────────────────────────────────────────────────
interface SearchStoreState {
  recentSearches: string[];
  addSearch: (query: string) => void;
  clearSearchHistory: () => void;
  removeSearch: (query: string) => void;
}

export const useSearchStore = create<SearchStoreState>()(
  persist(
    (set) => ({
      recentSearches: [],

      addSearch: (query: string) => {
        set((state) => {
          const filtered = state.recentSearches.filter((q) => q !== query);
          return {
            recentSearches: [query, ...filtered].slice(0, 10), // 保留最近10条
          };
        });
      },

      clearSearchHistory: () => {
        set({ recentSearches: [] });
      },

      removeSearch: (query: string) => {
        set((state) => ({
          recentSearches: state.recentSearches.filter((q) => q !== query),
        }));
      },
    }),
    {
      name: 'search-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// ─────────────────────────────────────────────────
// UI/主题 Store
// ─────────────────────────────────────────────────
type Theme = 'light' | 'dark' | 'auto';

interface UIStoreState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  fontSize: 'small' | 'normal' | 'large';
  setFontSize: (size: 'small' | 'normal' | 'large') => void;
}

export const useUIStore = create<UIStoreState>()(
  persist(
    (set) => ({
      theme: 'light' as Theme,
      fontSize: 'normal' as const,

      setTheme: (theme: Theme) => {
        set({ theme });
      },

      setFontSize: (fontSize: 'small' | 'normal' | 'large') => {
        set({ fontSize });
      },
    }),
    {
      name: 'ui-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
