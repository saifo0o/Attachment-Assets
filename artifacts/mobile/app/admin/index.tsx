import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { users, announcements, leaveRequests, documents } = useAppData();

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending').length;
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const stats = [
    { icon: 'users' as const, label: 'Employees', value: users.length, color: '#1B2B5E' },
    { icon: 'bell' as const, label: 'Announcements', value: announcements.length, color: '#2563EB' },
    { icon: 'calendar' as const, label: 'Pending Leaves', value: pendingLeaves, color: '#D97706' },
    { icon: 'folder' as const, label: 'Documents', value: documents.length, color: '#059669' },
  ];

  const actions = [
    {
      icon: 'plus-circle' as const,
      label: 'New Announcement',
      sub: 'Publish company or department news',
      route: '/admin/new-announcement',
      color: '#2563EB',
    },
    {
      icon: 'upload' as const,
      label: 'Upload Document',
      sub: 'Add SOPs, policies, or forms',
      route: '/admin/new-document',
      color: '#059669',
    },
    {
      icon: 'calendar' as const,
      label: 'Review Leave Requests',
      sub: `${pendingLeaves} request${pendingLeaves !== 1 ? 's' : ''} awaiting review`,
      route: '/(tabs)/leave',
      color: '#D97706',
    },
    {
      icon: 'users' as const,
      label: 'Employee Directory',
      sub: 'View all staff profiles',
      route: '/(tabs)/directory',
      color: '#1B2B5E',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 8, backgroundColor: colors.primary, borderBottomColor: colors.border },
        ]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>
        <View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSub}>Grand Hotel Management</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Platform.OS === 'web' ? 34 : 48 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats grid */}
        <View style={styles.statsGrid}>
          {stats.map((s) => (
            <View
              key={s.label}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.statIcon, { backgroundColor: s.color + '18' }]}>
                <Feather name={s.icon} size={20} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>QUICK ACTIONS</Text>
        <View style={styles.actionList}>
          {actions.map((action) => (
            <Pressable
              key={action.label}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => router.push(action.route as never)}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '18' }]}>
                <Feather name={action.icon} size={22} color={action.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
                <Text style={[styles.actionSub, { color: colors.mutedForeground }]}>{action.sub}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 20, color: '#FFFFFF' },
  headerSub: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  scroll: { padding: 16, gap: 0 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: {
    width: '47.5%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  statIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 28 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 13 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 1, marginBottom: 10 },
  actionList: { gap: 8 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  actionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  actionSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
});
