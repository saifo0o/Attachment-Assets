import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBadge } from '@/components/StatusBadge';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function getDayCount(start: string, end: string) {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1;
}

export default function LeaveDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { leaveRequests, updateLeaveRequest, getUserById, addNotification } = useAppData();
  const [comment, setComment] = useState('');
  const [acting, setActing] = useState(false);

  const leave = leaveRequests.find((l) => l.id === id);
  const employee = leave ? getUserById(leave.employee_id) : undefined;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const canAct =
    (user?.role === 'manager' || user?.role === 'admin') &&
    leave?.status === 'pending';

  const handleAction = async (action: 'approved' | 'rejected') => {
    if (!leave || !user) return;
    setActing(true);
    await updateLeaveRequest(leave.id, {
      status: action,
      manager_comment: comment.trim() || undefined,
    });
    await addNotification({
      user_id: leave.employee_id,
      title: action === 'approved' ? 'Leave Request Approved' : 'Leave Request Not Approved',
      message:
        action === 'approved'
          ? `Your ${leave.leave_type} leave (${leave.start_date} – ${leave.end_date}) has been approved.`
          : `Your ${leave.leave_type} leave request was not approved. ${comment.trim() ? 'See manager comments.' : ''}`,
      type: 'leave',
      ref_id: leave.id,
    });
    Haptics.notificationAsync(
      action === 'approved'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning
    );
    setActing(false);
    Alert.alert(
      action === 'approved' ? 'Approved' : 'Rejected',
      `Leave request has been ${action}.`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  if (!leave) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Leave request not found.</Text>
      </View>
    );
  }

  const days = getDayCount(leave.start_date, leave.end_date);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Leave Details</Text>
        <StatusBadge status={leave.status} small />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : 48 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Employee info */}
        {employee && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <UserAvatar name={employee.full_name} avatarColor={employee.avatar_color} size={52} fontSize={18} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.empName, { color: colors.foreground }]}>{employee.full_name}</Text>
              <Text style={[styles.empRole, { color: colors.mutedForeground }]}>{employee.position}</Text>
              <Text style={[styles.empId, { color: colors.mutedForeground }]}>{employee.employee_id}</Text>
            </View>
          </View>
        )}

        {/* Leave details */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, gap: 14 }]}>
          <Row icon="tag" label="Leave Type" value={`${leave.leave_type} Leave`} colors={colors} />
          <Row icon="calendar" label="Start Date" value={formatDate(leave.start_date)} colors={colors} />
          <Row icon="calendar" label="End Date" value={formatDate(leave.end_date)} colors={colors} />
          <Row icon="clock" label="Duration" value={`${days} day${days !== 1 ? 's' : ''}`} colors={colors} />
          <Row icon="file-text" label="Submitted" value={formatDate(leave.created_at)} colors={colors} />
        </View>

        {/* Reason */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>REASON</Text>
          <Text style={[styles.reasonText, { color: colors.foreground }]}>{leave.reason}</Text>
        </View>

        {/* Manager comment (if any) */}
        {leave.manager_comment && (
          <View style={[styles.card, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MANAGER COMMENT</Text>
            <Text style={[styles.commentText, { color: colors.foreground }]}>{leave.manager_comment}</Text>
          </View>
        )}

        {/* Action area for managers */}
        {canAct && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, gap: 14 }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MANAGER ACTION</Text>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Add a comment (optional)..."
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.commentInput,
                { borderColor: colors.border, backgroundColor: colors.muted, color: colors.foreground },
              ]}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <View style={styles.actionRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.rejectBtn,
                  { borderColor: colors.destructive, opacity: pressed || acting ? 0.7 : 1 },
                ]}
                onPress={() => handleAction('rejected')}
                disabled={acting}
              >
                <Feather name="x" size={16} color={colors.destructive} />
                <Text style={[styles.rejectBtnText, { color: colors.destructive }]}>Reject</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.approveBtn,
                  { backgroundColor: '#059669', opacity: pressed || acting ? 0.7 : 1 },
                ]}
                onPress={() => handleAction('approved')}
                disabled={acting}
              >
                <Feather name="check" size={16} color="#FFFFFF" />
                <Text style={styles.approveBtnText}>Approve</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Row({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value: string;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <View style={styles.row}>
      <Feather name={icon} size={16} color={colors.mutedForeground} />
      <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 18, flex: 1 },
  scroll: { padding: 16, gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16 },
  empName: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  empRole: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  empId: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  sectionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 1, marginBottom: 8 },
  reasonText: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 23 },
  commentText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, flex: 1 },
  rowValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  commentInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    minHeight: 80,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 13,
  },
  rejectBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  approveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    paddingVertical: 13,
  },
  approveBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#FFFFFF' },
  notFound: { fontFamily: 'Inter_400Regular', fontSize: 16, padding: 24 },
});
