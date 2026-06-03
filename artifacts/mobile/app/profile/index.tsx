import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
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
import { UserAvatar } from '@/components/UserAvatar';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { useAppData } from '@/context/AppDataContext';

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

export default function MyProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();
  const { getDepartmentName } = useAppData();
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingEmergency, setEditingEmergency] = useState(false);
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [emergency, setEmergency] = useState(user?.emergency_contact ?? '');

  if (!user) return null;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout();
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]);
    }
  };

  const savePhone = async () => {
    await updateUser({ phone: phone.trim() });
    setEditingPhone(false);
  };

  const saveEmergency = async () => {
    await updateUser({ emergency_contact: emergency.trim() });
    setEditingEmergency(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <View style={styles.headerInner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerLabel}>My Profile</Text>
            <Text style={styles.headerName}>{user.full_name}</Text>
            <View style={[styles.rolePill, { backgroundColor: ROLE_COLORS[user.role] + '30' }]}>
              <Text style={[styles.roleText, { color: '#FFFFFF' }]}>{ROLE_LABELS[user.role]}</Text>
            </View>
          </View>
          <UserAvatar name={user.full_name} avatarColor={user.avatar_color} size={72} fontSize={26} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : 48 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Employee Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>EMPLOYEE INFORMATION</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <InfoRow label="Employee ID" value={user.employee_id} colors={colors} />
            <Divider colors={colors} />
            <InfoRow label="Position" value={user.position} colors={colors} />
            <Divider colors={colors} />
            <InfoRow label="Department" value={getDepartmentName(user.department_id)} colors={colors} />
            <Divider colors={colors} />
            <InfoRow label="Email" value={user.email} colors={colors} />
          </View>
        </View>

        {/* Editable Contact Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>CONTACT INFORMATION</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Phone */}
            <View style={styles.editRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Phone</Text>
                {editingPhone ? (
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    style={[styles.editInput, { color: colors.foreground, borderColor: colors.border }]}
                    keyboardType="phone-pad"
                    autoFocus
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.foreground }]}>{user.phone}</Text>
                )}
              </View>
              {editingPhone ? (
                <Pressable onPress={savePhone}>
                  <Feather name="check" size={18} color="#059669" />
                </Pressable>
              ) : (
                <Pressable onPress={() => setEditingPhone(true)}>
                  <Feather name="edit-2" size={16} color={colors.mutedForeground} />
                </Pressable>
              )}
            </View>

            <Divider colors={colors} />

            {/* Emergency Contact */}
            <View style={styles.editRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Emergency Contact</Text>
                {editingEmergency ? (
                  <TextInput
                    value={emergency}
                    onChangeText={setEmergency}
                    style={[styles.editInput, { color: colors.foreground, borderColor: colors.border }]}
                    autoFocus
                  />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.foreground }]}>
                    {user.emergency_contact ?? '—'}
                  </Text>
                )}
              </View>
              {editingEmergency ? (
                <Pressable onPress={saveEmergency}>
                  <Feather name="check" size={18} color="#059669" />
                </Pressable>
              ) : (
                <Pressable onPress={() => setEditingEmergency(true)}>
                  <Feather name="edit-2" size={16} color={colors.mutedForeground} />
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {/* Quick links */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>QUICK LINKS</Text>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinkRow icon="calendar" label="My Leave Requests" onPress={() => router.push('/(tabs)/leave')} colors={colors} />
            <Divider colors={colors} />
            <LinkRow icon="bell" label="Announcements" onPress={() => router.push('/announcements')} colors={colors} />
            {user.role === 'admin' && (
              <>
                <Divider colors={colors} />
                <LinkRow icon="settings" label="Admin Panel" onPress={() => router.push('/admin')} colors={colors} accent />
              </>
            )}
          </View>
        </View>

        {/* Sign out */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutBtn,
            { borderColor: colors.destructive, opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={16} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value, colors }: { label: string; value: string; colors: ReturnType<typeof import('@/hooks/useColors').useColors> }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.fieldValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

function Divider({ colors }: { colors: ReturnType<typeof import('@/hooks/useColors').useColors> }) {
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

function LinkRow({
  icon, label, onPress, colors, accent,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
  accent?: boolean;
}) {
  const col = accent ? '#7C3AED' : colors.foreground;
  return (
    <Pressable style={({ pressed }) => [styles.linkRow, { opacity: pressed ? 0.6 : 1 }]} onPress={onPress}>
      <Feather name={icon} size={16} color={col} />
      <Text style={[styles.linkLabel, { color: col }]}>{label}</Text>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 24 },
  headerInner: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.65)', marginBottom: 4 },
  headerName: { fontFamily: 'Inter_700Bold', fontSize: 22, color: '#FFFFFF', marginBottom: 8 },
  rolePill: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  roleText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  scroll: { padding: 16, gap: 0 },
  section: { marginBottom: 20 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 1, marginBottom: 8 },
  card: { borderRadius: 14, borderWidth: 1 },
  infoRow: { paddingHorizontal: 16, paddingVertical: 13 },
  editRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  fieldLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 3 },
  fieldValue: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  editInput: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    borderBottomWidth: 1,
    paddingVertical: 2,
  },
  divider: { height: 1, marginHorizontal: 16 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  linkLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, flex: 1 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
});
