import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { LeaveRequest, LeaveStatus } from '@/types';

const FILTER_TABS: { label: string; value: LeaveStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDayCount(start: string, end: string) {
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24)) + 1;
}

export default function LeaveScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { leaveRequests, getUserById } = useAppData();
  const [activeFilter, setActiveFilter] = useState<LeaveStatus | 'all'>('all');

  const filtered = useMemo(() => {
    let base = leaveRequests;
    if (user?.role === 'employee') {
      base = base.filter((l) => l.employee_id === user.id);
    }
    if (activeFilter !== 'all') {
      base = base.filter((l) => l.status === activeFilter);
    }
    return base.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [leaveRequests, user, activeFilter]);

  const pendingCount = leaveRequests.filter((l) => {
    if (user?.role === 'employee') return l.employee_id === user.id && l.status === 'pending';
    return l.status === 'pending';
  }).length;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Leave Requests</Text>
            {pendingCount > 0 && (
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {pendingCount} pending {user?.role !== 'employee' ? 'review' : ''}
              </Text>
            )}
          </View>
          <Pressable
            style={[styles.newBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/leave/new')}
          >
            <Feather name="plus" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Filter tabs */}
        <View style={styles.filterRow}>
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.value;
            return (
              <Pressable
                key={tab.value}
                style={[
                  styles.filterTab,
                  { borderColor: colors.border },
                  active && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                onPress={() => setActiveFilter(tab.value)}
              >
                <Text style={[styles.filterTabText, { color: active ? '#FFFFFF' : colors.mutedForeground }]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === 'web' ? 34 : 100 },
        ]}
        renderItem={({ item }) => {
          const employee = getUserById(item.employee_id);
          return (
            <LeaveCard
              leave={item}
              showEmployee={user?.role !== 'employee'}
              employeeName={employee?.full_name ?? '—'}
              employeeAvatar={employee?.avatar_color ?? '#999'}
              onPress={() => router.push(`/leave/${item.id}` as never)}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="calendar"
            title="No leave requests"
            subtitle={user?.role === 'employee' ? 'Tap + to submit a new request' : 'No requests match this filter'}
          />
        }
        scrollEnabled={!!filtered.length}
      />
    </View>
  );
}

function LeaveCard({
  leave,
  showEmployee,
  employeeName,
  employeeAvatar,
  onPress,
}: {
  leave: LeaveRequest;
  showEmployee: boolean;
  employeeName: string;
  employeeAvatar: string;
  onPress: () => void;
}) {
  const colors = useColors();
  const days = getDayCount(leave.start_date, leave.end_date);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        {showEmployee && (
          <View style={styles.employeeRow}>
            <UserAvatar name={employeeName} avatarColor={employeeAvatar} size={28} fontSize={11} />
            <Text style={[styles.employeeName, { color: colors.mutedForeground }]}>{employeeName}</Text>
          </View>
        )}
        <View style={styles.cardTopRight}>
          <StatusBadge status={leave.status} small />
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={[styles.leaveTypeTag, { backgroundColor: colors.muted }]}>
          <Text style={[styles.leaveTypeText, { color: colors.primary }]}>{leave.leave_type}</Text>
        </View>
        <Text style={[styles.leaveTitle, { color: colors.foreground }]}>
          {days} day{days !== 1 ? 's' : ''} leave
        </Text>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={12} color={colors.mutedForeground} />
          <Text style={[styles.dateTxt, { color: colors.mutedForeground }]}>
            {formatDate(leave.start_date)} – {formatDate(leave.end_date)}
          </Text>
        </View>
        {leave.reason && (
          <Text style={[styles.reason, { color: colors.mutedForeground }]} numberOfLines={2}>
            {leave.reason}
          </Text>
        )}
      </View>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={styles.arrow} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  newBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterTab: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 7,
    alignItems: 'center',
  },
  filterTabText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  listContent: { padding: 16, gap: 10 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  employeeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  employeeName: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  cardTopRight: { marginLeft: 'auto' as never },
  cardBody: { gap: 4 },
  leaveTypeTag: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 4,
  },
  leaveTypeText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  leaveTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateTxt: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  reason: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 4, lineHeight: 18 },
  arrow: { position: 'absolute', right: 14, top: '50%' as never },
});
