import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Dataset, Project, Report, ChatMessage, Activity, UserPreferences } from '@shared/schema';

interface AppState {
  // Theme
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  
  // Language
  language: 'en' | 'ar';
  setLanguage: (language: 'en' | 'ar') => void;
  
  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  
  // Current user (mock for now)
  currentUser: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: 'admin' | 'analyst' | 'viewer';
  };
  
  // Selected dataset for chat
  selectedDatasetId: string | null;
  setSelectedDatasetId: (id: string | null) => void;
  
  // Chat panel visibility
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  toggleChat: () => void;
  
  // User preferences
  preferences: UserPreferences;
  setPreferences: (preferences: Partial<UserPreferences>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Theme
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      
      // Language
      language: 'en',
      setLanguage: (language) => set({ language }),
      
      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      // Current user (mock data)
      currentUser: {
        id: 'user-1',
        name: 'Alex Johnson',
        email: 'alex@company.com',
        role: 'analyst',
      },
      
      // Selected dataset
      selectedDatasetId: null,
      setSelectedDatasetId: (id) => set({ selectedDatasetId: id }),
      
      // Chat panel
      chatOpen: false,
      setChatOpen: (open) => set({ chatOpen: open }),
      toggleChat: () => set((state) => ({ chatOpen: !state.chatOpen })),
      
      // Preferences
      preferences: {
        id: 'user-1',
        theme: 'system',
        language: 'en',
        notifications: {
          email: true,
          push: true,
          comments: true,
          reports: true,
        },
      },
      setPreferences: (newPrefs) => set((state) => ({
        preferences: { ...state.preferences, ...newPrefs },
      })),
    }),
    {
      name: 'datahub-storage',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        sidebarOpen: state.sidebarOpen,
        preferences: state.preferences,
      }),
    }
  )
);

// Dataset store
interface DatasetState {
  datasets: Dataset[];
  setDatasets: (datasets: Dataset[]) => void;
  addDataset: (dataset: Dataset) => void;
  removeDataset: (id: string) => void;
  updateDataset: (id: string, updates: Partial<Dataset>) => void;
}

export const useDatasetStore = create<DatasetState>((set) => ({
  datasets: [],
  setDatasets: (datasets) => set({ datasets }),
  addDataset: (dataset) => set((state) => ({ datasets: [...state.datasets, dataset] })),
  removeDataset: (id) => set((state) => ({ datasets: state.datasets.filter((d) => d.id !== id) })),
  updateDataset: (id, updates) => set((state) => ({
    datasets: state.datasets.map((d) => (d.id === id ? { ...d, ...updates } : d)),
  })),
}));

// Project store
interface ProjectState {
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  removeProject: (id: string) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projects: [],
  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  removeProject: (id) => set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),
}));

// Report store
interface ReportState {
  reports: Report[];
  setReports: (reports: Report[]) => void;
  addReport: (report: Report) => void;
  removeReport: (id: string) => void;
}

export const useReportStore = create<ReportState>((set) => ({
  reports: [],
  setReports: (reports) => set({ reports }),
  addReport: (report) => set((state) => ({ reports: [...state.reports, report] })),
  removeReport: (id) => set((state) => ({ reports: state.reports.filter((r) => r.id !== id) })),
}));

// Chat store
interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setLoading: (loading) => set({ isLoading: loading }),
  clearMessages: () => set({ messages: [] }),
}));

// Activity store
interface ActivityState {
  activities: Activity[];
  setActivities: (activities: Activity[]) => void;
  addActivity: (activity: Activity) => void;
}

export const useActivityStore = create<ActivityState>((set) => ({
  activities: [],
  setActivities: (activities) => set({ activities }),
  addActivity: (activity) => set((state) => ({ activities: [activity, ...state.activities] })),
}));
