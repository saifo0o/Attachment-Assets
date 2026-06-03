import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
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
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getDayCount(start: string, end: string) {
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24)) + 1;
}

export default function LeaveScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { leaveRequests, updateLeaveRequest } = useAppData();
  const [activeFilter, setActiveFilter] = useState<LeaveStatus | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const getUserById = useAppData().getUserById;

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

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleApprove = useCallback(async (id: string) => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateLeaveRequest(id, { status: 'approved', reviewed_by: user?.id, reviewed_at: new Date().toISOString() });
  }, [updateLeaveRequest, user]);

  const handleReject = useCallback(async (id: string) => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    await updateLeaveRequest(id, { status: 'rejected', reviewed_by: user?.id, reviewed_at: new Date().toISOString() });
  }, [updateLeaveRequest, user]);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const canReview = user?.role !== 'employee';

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
                {pendingCount} pending {canReview ? 'review' : ''}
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

        <View style={styles.filterRow}>
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.value;
            const count =
              tab.value === 'pending' && canReview
                ? leaveRequests.filter((l) => l.status === 'pending').length
                : 0;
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
                  {count > 0 ? ` (${count})` : ''}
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
          filtered.length === 0 && { flex: 1 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item }) => {
          const employee = getUserById(item.employee_id);
          return (
            <LeaveCard
              leave={item}
              showEmployee={canReview}
              employeeName={employee?.full_name ?? '—'}
              employeeAvatar={employee?.avatar_color ?? '#999'}
              canReview={canReview && item.status === 'pending'}
              onPress={() => router.push(`/leave/${item.id}` as never)}
              onApprove={() => handleApprove(item.id)}
              onReject={() => handleReject(item.id)}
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
      />
    </View>
  );
}

function LeaveCard({
  leave,
  showEmployee,
  employeeName,
  employeeAvatar,
  canReview,
  onPress,
  onApprove,
  onReject,
}: {
  leave: LeaveRequest;
  showEmployee: boolean;
  employeeName: string;
  employeeAvatar: string;
  canReview: boolean;
  onPress: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const colors = useColors();
  const days = getDayCount(leave.start_date, leave.end_date);
  const scale = React.useRef(new Animated.Value(1)).current;

  const onPressIn = () => !canReview && Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }).start();

  return (
    <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}>
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: leave.status === 'pending' ? `${colors.accent}60` : colors.border,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.cardTop}>
          {showEmployee ? (
            <View style={styles.employeeRow}>
              <UserAvatar name={employeeName} avatarColor={employeeAvatar} size={28} fontSize={11} />
              <Text style={[styles.employeeName, { color: colors.foreground }]}>{employeeName}</Text>
            </View>
          ) : (
            <View style={[styles.leaveTypeTag, { backgroundColor: colors.muted }]}>
              <Text style={[styles.leaveTypeText, { color: colors.primary }]}>{leave.leave_type}</Text>
            </View>
          )}
          <StatusBadge status={leave.status} small />
        </View>

        <View style={styles.cardBody}>
          {showEmployee && (
            <View style={[styles.leaveTypeTag, { backgroundColor: colors.muted, alignSelf: 'flex-start' }]}>
              <Text style={[styles.leaveTypeText, { color: colors.primary }]}>{leave.leave_type}</Text>
            </View>
          )}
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

        {canReview ? (
          <View style={styles.reviewRow}>
            <Pressable
              style={({ pressed }) => [styles.rejectBtn, { opacity: pressed ? 0.7 : 1 }]}
              onPress={(e) => { e.stopPropagation?.(); onReject(); }}
            >
              <Feather name="x" size={14} color="#DC2626" />
              <Text style={styles.rejectText}>Reject</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.approveBtn, { opacity: pressed ? 0.7 : 1 }]}
              onPress={(e) => { e.stopPropagation?.(); onApprove(); }}
            >
              <Feather name="check" size={14} color="#FFFFFF" />
              <Text style={styles.approveTxt}>Approve</Text>
            </Pressable>
          </View>
        ) : (
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={styles.arrow} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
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
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  employeeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  employeeName: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  cardBody: { gap: 5 },
  leaveTypeTag: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 2,
  },
  leaveTypeText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  leaveTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateTxt: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  reason: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2, lineHeight: 18 },
  reviewRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 9,
    paddingVertical: 9,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  rejectText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#DC2626' },
  approveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 9,
    paddingVertical: 9,
    backgroundColor: '#059669',
  },
  approveTxt: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#FFFFFF' },
  arrow: { position: 'absolute', right: 14, top: '50%' as never },
});
