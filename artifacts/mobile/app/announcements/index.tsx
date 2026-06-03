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
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { Announcement, AnnouncementCategory } from '@/types';

const CATS: Array<AnnouncementCategory | 'All'> = ['All', 'Company', 'Department', 'Event', 'Urgent'];

const CAT_COLORS: Record<string, string> = {
  Company: '#1B2B5E',
  Department: '#2563EB',
  Event: '#C9A84C',
  Urgent: '#DC2626',
};

function timeAgo(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AnnouncementsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { announcements, deleteAnnouncement, getUserById } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<AnnouncementCategory | 'All'>('All');

  const filtered = useMemo(() => {
    return announcements
      .filter((a) => {
        const matchSearch =
          !search ||
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.content.toLowerCase().includes(search.toLowerCase());
        const matchCat = selectedCat === 'All' || a.category === selectedCat;
        return matchSearch && matchCat;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [announcements, search, selectedCat]);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <View style={styles.backRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Feather name="arrow-left" size={22} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.title, { color: colors.foreground }]}>Announcements</Text>
          </View>
          {user?.role === 'admin' && (
            <Pressable
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/admin/new-announcement')}
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search announcements..." />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATS}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.catList}
          style={{ marginTop: 12 }}
          renderItem={({ item }) => {
            const active = selectedCat === item;
            const catColor = item !== 'All' ? CAT_COLORS[item] : colors.primary;
            return (
              <Pressable
                style={[
                  styles.catChip,
                  {
                    backgroundColor: active ? catColor : colors.muted,
                    borderColor: active ? catColor : colors.border,
                  },
                ]}
                onPress={() => setSelectedCat(item as AnnouncementCategory | 'All')}
              >
                <Text style={[styles.catText, { color: active ? '#FFFFFF' : colors.mutedForeground }]}>
                  {item}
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
        renderItem={({ item }) => {
          const author = getUserById(item.author_id);
          return (
            <AnnouncementCard
              ann={item}
              authorName={author?.full_name ?? 'Staff'}
              authorColor={author?.avatar_color ?? '#999'}
              isAdmin={user?.role === 'admin'}
              onPress={() => router.push(`/announcements/${item.id}` as never)}
              onDelete={() => deleteAnnouncement(item.id)}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState icon="bell" title="No announcements" subtitle="Check back later for company news" />
        }
        scrollEnabled={!!filtered.length}
      />
    </View>
  );
}

function AnnouncementCard({
  ann,
  authorName,
  authorColor,
  isAdmin,
  onPress,
  onDelete,
}: {
  ann: Announcement;
  authorName: string;
  authorColor: string;
  isAdmin: boolean;
  onPress: () => void;
  onDelete: () => void;
}) {
  const colors = useColors();
  const catColor = CAT_COLORS[ann.category] ?? '#1B2B5E';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.catBar, { backgroundColor: catColor }]} />
      <View style={styles.cardInner}>
        <View style={styles.cardTop}>
          <View style={[styles.catTag, { backgroundColor: catColor + '18' }]}>
            <Text style={[styles.catTagText, { color: catColor }]}>{ann.category.toUpperCase()}</Text>
          </View>
          <Text style={[styles.timeAgo, { color: colors.mutedForeground }]}>{timeAgo(ann.created_at)}</Text>
        </View>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>{ann.title}</Text>
        <Text style={[styles.cardContent, { color: colors.mutedForeground }]} numberOfLines={2}>
          {ann.content}
        </Text>
        <View style={styles.cardFooter}>
          <View style={styles.authorRow}>
            <UserAvatar name={authorName} avatarColor={authorColor} size={22} fontSize={9} />
            <Text style={[styles.authorName, { color: colors.mutedForeground }]}>{authorName}</Text>
          </View>
          <View style={styles.cardActions}>
            {isAdmin && (
              <Pressable
                style={({ pressed }) => [styles.delBtn, { opacity: pressed ? 0.6 : 1 }]}
                onPress={onDelete}
              >
                <Feather name="trash-2" size={14} color="#DC2626" />
              </Pressable>
            )}
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 4 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  catList: { gap: 8, paddingRight: 16 },
  catChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1 },
  catText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  listContent: { padding: 16, gap: 10 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  catBar: { width: 4 },
  cardInner: { flex: 1, padding: 14, gap: 6 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  catTag: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  catTagText: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 0.5 },
  timeAgo: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  cardTitle: { fontFamily: 'Inter_700Bold', fontSize: 15, lineHeight: 22 },
  cardContent: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  authorName: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  delBtn: { padding: 4 },
});
