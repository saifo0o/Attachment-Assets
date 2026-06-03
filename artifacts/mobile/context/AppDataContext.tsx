import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  Announcement,
  AppNotification,
  Department,
  Document,
  LeaveRequest,
  User,
} from '@/types';
import {
  SEED_ANNOUNCEMENTS,
  SEED_DEPARTMENTS,
  SEED_DOCUMENTS,
  SEED_LEAVE_REQUESTS,
  SEED_NOTIFICATIONS,
  SEED_USERS,
} from '@/data/seed';

interface AppDataContextValue {
  users: User[];
  departments: Department[];
  announcements: Announcement[];
  leaveRequests: LeaveRequest[];
  documents: Document[];
  notifications: AppNotification[];
  addAnnouncement: (a: Omit<Announcement, 'id' | 'created_at'>) => Promise<void>;
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  addLeaveRequest: (lr: Omit<LeaveRequest, 'id' | 'created_at' | 'status'>) => Promise<void>;
  updateLeaveRequest: (id: string, updates: Partial<LeaveRequest>) => Promise<void>;
  addDocument: (d: Omit<Document, 'id' | 'created_at'>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (userId: string) => Promise<void>;
  addNotification: (n: Omit<AppNotification, 'id' | 'created_at' | 'read_status'>) => Promise<void>;
  getDepartmentName: (id: string) => string;
  getUserById: (id: string) => User | undefined;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const KEY = {
  announcements: 'app_announcements',
  leaves: 'app_leaves',
  documents: 'app_documents',
  notifications: 'app_notifications',
};

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(SEED_ANNOUNCEMENTS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(SEED_LEAVE_REQUESTS);
  const [documents, setDocuments] = useState<Document[]>(SEED_DOCUMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);

  useEffect(() => {
    (async () => {
      const [a, l, d, n] = await Promise.all([
        AsyncStorage.getItem(KEY.announcements),
        AsyncStorage.getItem(KEY.leaves),
        AsyncStorage.getItem(KEY.documents),
        AsyncStorage.getItem(KEY.notifications),
      ]);
      if (a) setAnnouncements(JSON.parse(a));
      if (l) setLeaveRequests(JSON.parse(l));
      if (d) setDocuments(JSON.parse(d));
      if (n) setNotifications(JSON.parse(n));
    })();
  }, []);

  const persist = useCallback(async (key: string, value: unknown) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  }, []);

  const addAnnouncement = useCallback(async (a: Omit<Announcement, 'id' | 'created_at'>) => {
    const newItem: Announcement = { ...a, id: genId(), created_at: new Date().toISOString() };
    setAnnouncements((prev) => {
      const updated = [newItem, ...prev];
      persist(KEY.announcements, updated);
      return updated;
    });
  }, [persist]);

  const updateAnnouncement = useCallback(async (id: string, updates: Partial<Announcement>) => {
    setAnnouncements((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
      persist(KEY.announcements, updated);
      return updated;
    });
  }, [persist]);

  const deleteAnnouncement = useCallback(async (id: string) => {
    setAnnouncements((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      persist(KEY.announcements, updated);
      return updated;
    });
  }, [persist]);

  const addLeaveRequest = useCallback(
    async (lr: Omit<LeaveRequest, 'id' | 'created_at' | 'status'>) => {
      const newItem: LeaveRequest = {
        ...lr,
        id: genId(),
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      setLeaveRequests((prev) => {
        const updated = [newItem, ...prev];
        persist(KEY.leaves, updated);
        return updated;
      });
    },
    [persist]
  );

  const updateLeaveRequest = useCallback(async (id: string, updates: Partial<LeaveRequest>) => {
    setLeaveRequests((prev) => {
      const updated = prev.map((l) => (l.id === id ? { ...l, ...updates } : l));
      persist(KEY.leaves, updated);
      return updated;
    });
  }, [persist]);

  const addDocument = useCallback(async (d: Omit<Document, 'id' | 'created_at'>) => {
    const newItem: Document = { ...d, id: genId(), created_at: new Date().toISOString() };
    setDocuments((prev) => {
      const updated = [newItem, ...prev];
      persist(KEY.documents, updated);
      return updated;
    });
  }, [persist]);

  const deleteDocument = useCallback(async (id: string) => {
    setDocuments((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      persist(KEY.documents, updated);
      return updated;
    });
  }, [persist]);

  const markNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read_status: true } : n));
      persist(KEY.notifications, updated);
      return updated;
    });
  }, [persist]);

  const markAllNotificationsRead = useCallback(async (userId: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.user_id === userId || n.user_id === 'all' ? { ...n, read_status: true } : n
      );
      persist(KEY.notifications, updated);
      return updated;
    });
  }, [persist]);

  const addNotification = useCallback(
    async (n: Omit<AppNotification, 'id' | 'created_at' | 'read_status'>) => {
      const newItem: AppNotification = {
        ...n,
        id: genId(),
        read_status: false,
        created_at: new Date().toISOString(),
      };
      setNotifications((prev) => {
        const updated = [newItem, ...prev];
        persist(KEY.notifications, updated);
        return updated;
      });
    },
    [persist]
  );

  const getDepartmentName = useCallback(
    (id: string) => SEED_DEPARTMENTS.find((d) => d.id === id)?.name ?? '—',
    []
  );

  const getUserById = useCallback((id: string) => SEED_USERS.find((u) => u.id === id), []);

  return (
    <AppDataContext.Provider
      value={{
        users: SEED_USERS,
        departments: SEED_DEPARTMENTS,
        announcements,
        leaveRequests,
        documents,
        notifications,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        addLeaveRequest,
        updateLeaveRequest,
        addDocument,
        deleteDocument,
        markNotificationRead,
        markAllNotificationsRead,
        addNotification,
        getDepartmentName,
        getUserById,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
