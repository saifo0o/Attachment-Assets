import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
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
import { UserAvatar } from '@/components/UserAvatar';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  employee: 'Employee',
};

const ROLE_COLORS: Record<string, string> = {
  admin: '#7C3AED',
  manager: '#1B2B5E',
  employee: '#059669',
};

export default function EmployeeProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { users, getDepartmentName } = useAppData();

  const employee = users.find((u) => u.id === id);
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  if (!employee) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Employee not found.</Text>
      </View>
    );
  }

  const roleColor = ROLE_COLORS[employee.role] ?? '#1B2B5E';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero */}
      <View style={[styles.hero, { paddingTop: topPad + 8, backgroundColor: employee.avatar_color }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>
        <View style={styles.heroContent}>
          <UserAvatar name={employee.full_name} avatarColor="rgba(255,255,255,0.25)" size={80} fontSize={28} />
          <Text style={styles.heroName}>{employee.full_name}</Text>
          <Text style={styles.heroTitle}>{employee.position}</Text>
          <View style={[styles.roleBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Text style={styles.roleBadgeText}>{ROLE_LABELS[employee.role]}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : 48 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Info card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Field icon="briefcase" label="Employee ID" value={employee.employee_id} colors={colors} />
          <Div colors={colors} />
          <Field icon="layers" label="Department" value={getDepartmentName(employee.department_id)} colors={colors} />
          <Div colors={colors} />
          <Field icon="user" label="Position" value={employee.position} colors={colors} />
          <Div colors={colors} />
          <Field icon="mail" label="Email" value={employee.email} colors={colors} />
          <Div colors={colors} />
          <Field icon="phone" label="Phone" value={employee.phone} colors={colors} />
          <Div colors={colors} />
          <Field icon="calendar" label="Member Since" value={new Date(employee.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} colors={colors} />
        </View>
      </ScrollView>
    </View>
  );
}

function Field({
  icon, label, value, colors,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value: string;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <View style={styles.field}>
      <View style={[styles.fieldIcon, { backgroundColor: colors.muted }]}>
        <Feather name={icon} size={14} color={colors.mutedForeground} />
      </View>
      <View>
        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.fieldValue, { color: colors.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

function Div({ colors }: { colors: ReturnType<typeof import('@/hooks/useColors').useColors> }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { paddingHorizontal: 20, paddingBottom: 28 },
  backBtn: { padding: 4, marginBottom: 16 },
  heroContent: { alignItems: 'center', gap: 8 },
  heroName: { fontFamily: 'Inter_700Bold', fontSize: 22, color: '#FFFFFF', marginTop: 8 },
  heroTitle: { fontFamily: 'Inter_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  roleBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, marginTop: 4 },
  roleBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#FFFFFF' },
  scroll: { padding: 16 },
  card: { borderRadius: 16, borderWidth: 1 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  fieldIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 2 },
  fieldValue: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  divider: { height: 1, marginHorizontal: 16 },
  notFound: { fontFamily: 'Inter_400Regular', fontSize: 16, padding: 24 },
});
