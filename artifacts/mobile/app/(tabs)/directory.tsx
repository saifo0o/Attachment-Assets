import { Feather } from '@expo/vector-icons';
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
import { SearchBar } from '@/components/SearchBar';
import { UserAvatar } from '@/components/UserAvatar';
import { useAppData } from '@/context/AppDataContext';
import { useColors } from '@/hooks/useColors';
import { User } from '@/types';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
};

function getRoleColor(role: string) {
  if (role === 'admin') return '#7C3AED';
  if (role === 'manager') return '#1B2B5E';
  return '#059669';
}

export default function DirectoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { users, departments, getDepartmentName } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        !search ||
        u.full_name.toLowerCase().includes(search.toLowerCase()) ||
        u.position.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.employee_id.toLowerCase().includes(search.toLowerCase());
      const matchDept = !selectedDept || u.department_id === selectedDept;
      return matchSearch && matchDept;
    });
  }, [users, search, selectedDept]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Directory</Text>
          <View style={[styles.countBadge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.countText, { color: colors.mutedForeground }]}>
              {filtered.length}/{users.length}
            </Text>
          </View>
        </View>
        <View style={styles.searchWrap}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search by name, role, ID..." />
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: null, name: 'All' }, ...departments]}
          keyExtractor={(item) => item.id ?? 'all'}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => {
            const active = selectedDept === item.id;
            return (
              <Pressable
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.muted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedDept(item.id)}
              >
                <Text style={[styles.filterChipText, { color: active ? '#FFFFFF' : colors.mutedForeground }]}>
                  {item.name}
                </Text>
              </Pressable>
            );
          }}
        />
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
        renderItem={({ item }) => (
          <EmployeeCard
            user={item}
            deptName={getDepartmentName(item.department_id)}
            onPress={() => router.push(`/profile/${item.id}` as never)}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="users" title="No employees found" subtitle="Try adjusting your search or filter" />
        }
      />
    </View>
  );
}

function EmployeeCard({ user, deptName, onPress }: { user: User; deptName: string; onPress: () => void }) {
  const colors = useColors();
  const scale = React.useRef(new Animated.Value(1)).current;
  const roleColor = getRoleColor(user.role);

  const onPressIn = () => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 30 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }).start();

  return (
    <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}>
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border, transform: [{ scale }] },
        ]}
      >
        <UserAvatar name={user.full_name} avatarColor={user.avatar_color} size={50} fontSize={18} />
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: colors.foreground }]}>{user.full_name}</Text>
          <Text style={[styles.cardPosition, { color: colors.mutedForeground }]}>{user.position}</Text>
          <View style={styles.cardMeta}>
            <View style={[styles.deptChip, { backgroundColor: colors.muted }]}>
              <Feather name="layers" size={10} color={colors.mutedForeground} />
              <Text style={[styles.deptText, { color: colors.mutedForeground }]}>{deptName}</Text>
            </View>
            <View style={[styles.rolePill, { backgroundColor: roleColor + '20' }]}>
              <Text style={[styles.rolePillText, { color: roleColor }]}>{ROLE_LABELS[user.role]}</Text>
            </View>
          </View>
        </View>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </Animated.View>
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
    gap: 10,
    marginBottom: 12,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  countBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  countText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  searchWrap: { marginBottom: 12 },
  filterList: { gap: 8, paddingRight: 16 },
  filterChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  filterChipText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  listContent: { padding: 16, gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  cardPosition: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 1 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  deptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  deptText: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  rolePill: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  rolePillText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
});
