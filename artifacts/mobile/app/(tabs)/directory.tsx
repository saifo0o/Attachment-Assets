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

export default function DirectoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { users, departments, getDepartmentName } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        !search ||
        u.full_name.toLowerCase().includes(search.toLowerCase()) ||
        u.position.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchDept = !selectedDept || u.department_id === selectedDept;
      return matchSearch && matchDept;
    });
  }, [users, search, selectedDept]);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Directory</Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {filtered.length} of {users.length}
        </Text>
        <View style={styles.searchWrap}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search employees..." />
        </View>

        {/* Department filters */}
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
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#FFFFFF' : colors.mutedForeground },
                  ]}
                >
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
        ]}
        renderItem={({ item }) => <EmployeeCard user={item} deptName={getDepartmentName(item.department_id)} onPress={() => router.push(`/profile/${item.id}` as never)} />}
        ListEmptyComponent={
          <EmptyState icon="users" title="No employees found" subtitle="Try adjusting your search or filter" />
        }
        scrollEnabled={!!filtered.length}
      />
    </View>
  );
}

function EmployeeCard({
  user,
  deptName,
  onPress,
}: {
  user: User;
  deptName: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
      onPress={onPress}
    >
      <UserAvatar name={user.full_name} avatarColor={user.avatar_color} size={48} fontSize={17} />
      <View style={styles.cardInfo}>
        <Text style={[styles.cardName, { color: colors.foreground }]}>{user.full_name}</Text>
        <Text style={[styles.cardPosition, { color: colors.mutedForeground }]}>{user.position}</Text>
        <View style={styles.cardMeta}>
          <Feather name="layers" size={11} color={colors.mutedForeground} />
          <Text style={[styles.cardMetaText, { color: colors.mutedForeground }]}>{deptName}</Text>
          <View style={[styles.rolePill, { backgroundColor: getRoleColor(user.role) + '20' }]}>
            <Text style={[styles.rolePillText, { color: getRoleColor(user.role) }]}>
              {ROLE_LABELS[user.role]}
            </Text>
          </View>
        </View>
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

function getRoleColor(role: string) {
  if (role === 'admin') return '#7C3AED';
  if (role === 'manager') return '#1B2B5E';
  return '#059669';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    marginBottom: 2,
  },
  count: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginBottom: 12,
  },
  searchWrap: { marginBottom: 12 },
  filterList: { gap: 8, paddingRight: 16 },
  filterChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  cardInfo: { flex: 1 },
  cardName: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
  },
  cardPosition: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginTop: 1,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  cardMetaText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
  },
  rolePill: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 4,
  },
  rolePillText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
});
