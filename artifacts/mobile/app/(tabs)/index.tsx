import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionHeader } from '@/components/SectionHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

const QUICK_ACTIONS = [
  { icon: 'calendar' as const, label: 'Request\nLeave', route: '/leave/new' as const },
  { icon: 'folder' as const, label: 'Documents', route: '/documents-page' as const },
  { icon: 'users' as const, label: 'Directory', route: '/(tabs)/directory' as const },
  { icon: 'bell' as const, label: 'Announcements', route: '/announcements' as const },
];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { announcements, leaveRequests, documents, notifications, getDepartmentName } =
    useAppData();
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  const nativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: nativeDriver }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: nativeDriver }),
    ]).start();
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  if (!user) return null;

  const myLeaves = leaveRequests
    .filter((l) => l.employee_id === user.id)
    .slice(0, 3);

  const latestAnnouncements = announcements.slice(0, 3);
  const recentDocs = documents.slice(0, 3);

  const pendingLeaveCount =
    user.role !== 'employee'
      ? leaveRequests.filter((l) => l.status === 'pending').length
      : myLeaves.filter((l) => l.status === 'pending').length;

  const unreadCount = notifications.filter(
    (n) => !n.read_status && (n.user_id === user.id || n.user_id === 'all')
  ).length;

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPadding + 12, paddingBottom: Platform.OS === 'web' ? 34 : 100 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {/* Header */}
      <View style={[styles.headerCard, { backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Good {getTimeOfDay()}</Text>
            <Text style={styles.userName}>{user.full_name}</Text>
            <Text style={styles.userRole}>
              {user.position} · {getDepartmentName(user.department_id)}
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.headerRight, { opacity: pressed ? 0.7 : 1 }]}
            onPress={() => router.push('/profile')}
          >
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifCount}>{unreadCount}</Text>
              </View>
            )}
            <UserAvatar name={user.full_name} avatarColor={user.avatar_color} size={48} fontSize={18} />
            <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.6)" style={{ marginTop: 2 }} />
          </Pressable>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatPill label="Employee ID" value={user.employee_id} />
          <StatPill label="Pending" value={`${pendingLeaveCount} leave${pendingLeaveCount !== 1 ? 's' : ''}`} />
          <StatPill label="Unread" value={`${unreadCount} alerts`} />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Pressable
              key={action.label}
              style={({ pressed }) => [
                styles.actionBtn,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => {
                if (action.route === '/documents-page') {
                  router.push('/(tabs)/documents');
                } else {
                  router.push(action.route as never);
                }
              }}
            >
              <View style={[styles.actionIcon, { backgroundColor: `${colors.primary}18` }]}>
                <Feather name={action.icon} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Announcements */}
      <View style={styles.section}>
        <SectionHeader title="Latest Announcements" onSeeAll={() => router.push('/announcements')} />
        <View style={styles.list}>
          {latestAnnouncements.map((ann) => (
            <Pressable
              key={ann.id}
              style={({ pressed }) => [
                styles.announcementCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => router.push(`/announcements/${ann.id}` as never)}
            >
              <View style={[styles.annCategoryDot, { backgroundColor: getCategoryColor(ann.category) }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.annCategory, { color: colors.mutedForeground }]}>
                  {ann.category.toUpperCase()}
                </Text>
                <Text style={[styles.annTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {ann.title}
                </Text>
                <Text style={[styles.annDate, { color: colors.mutedForeground }]}>
                  {formatDate(ann.created_at)}
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      </View>

      {/* My Leave Requests */}
      {myLeaves.length > 0 && (
        <View style={styles.section}>
          <SectionHeader title={user.role !== 'employee' ? 'Leave Requests' : 'My Leave'} onSeeAll={() => router.push('/(tabs)/leave')} />
          <View style={styles.list}>
            {myLeaves.map((leave) => (
              <Pressable
                key={leave.id}
                style={({ pressed }) => [
                  styles.leaveCard,
                  { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
                onPress={() => router.push(`/leave/${leave.id}` as never)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.leaveType, { color: colors.foreground }]}>{leave.leave_type} Leave</Text>
                  <Text style={[styles.leaveDates, { color: colors.mutedForeground }]}>
                    {formatDate(leave.start_date)} – {formatDate(leave.end_date)}
                  </Text>
                </View>
                <StatusBadge status={leave.status} small />
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Recent Documents */}
      <View style={styles.section}>
        <SectionHeader title="Recent Documents" onSeeAll={() => router.push('/(tabs)/documents')} />
        <View style={styles.list}>
          {recentDocs.map((doc) => (
            <Pressable
              key={doc.id}
              style={({ pressed }) => [
                styles.docCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => router.push('/(tabs)/documents')}
            >
              <View style={[styles.docIcon, { backgroundColor: '#EEF2FF' }]}>
                <Feather name="file-text" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.docTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {doc.title}
                </Text>
                <Text style={[styles.docMeta, { color: colors.mutedForeground }]}>
                  {doc.category} · {doc.file_size}
                </Text>
              </View>
              <Feather name="download" size={16} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      </View>
      </Animated.View>
    </ScrollView>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={statStyles.pill}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  pill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    paddingVertical: 8,
  },
  value: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
  label: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function getCategoryColor(cat: string) {
  const map: Record<string, string> = {
    Company: '#1B2B5E',
    Department: '#2563EB',
    Event: '#C9A84C',
    Urgent: '#DC2626',
  };
  return map[cat] ?? '#6B7280';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 0 },
  headerCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  greeting: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'capitalize',
  },
  userName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
  },
  userRole: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
  },
  headerRight: { alignItems: 'flex-end', gap: 6 },
  notifBadge: {
    backgroundColor: '#C9A84C',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  notifCount: {
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    color: '#FFFFFF',
  },
  statsRow: { flexDirection: 'row', gap: 8 },
  section: { marginBottom: 24 },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionBtn: {
    width: '47%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    textAlign: 'center',
  },
  list: { gap: 8 },
  announcementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  annCategoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  annCategory: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  annTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  annDate: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    marginTop: 2,
  },
  leaveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  leaveType: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    marginBottom: 2,
  },
  leaveDates: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  docIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    marginBottom: 2,
  },
  docMeta: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
});
