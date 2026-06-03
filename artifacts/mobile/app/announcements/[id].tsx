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

const CAT_COLORS: Record<string, string> = {
  Company: '#1B2B5E',
  Department: '#2563EB',
  Event: '#C9A84C',
  Urgent: '#DC2626',
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function AnnouncementDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { announcements, getUserById, getDepartmentName } = useAppData();

  const ann = announcements.find((a) => a.id === id);
  const author = ann ? getUserById(ann.author_id) : undefined;

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  if (!ann) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Announcement not found.</Text>
      </View>
    );
  }

  const catColor = CAT_COLORS[ann.category] ?? '#1B2B5E';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 8,
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={[styles.catTag, { backgroundColor: catColor + '18' }]}>
          <Text style={[styles.catText, { color: catColor }]}>{ann.category.toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Platform.OS === 'web' ? 34 : 48 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Color bar */}
        <View style={[styles.colorBar, { backgroundColor: catColor }]} />

        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.foreground }]}>{ann.title}</Text>

          {/* Meta */}
          <View style={styles.metaRow}>
            {author && (
              <View style={styles.authorRow}>
                <UserAvatar name={author.full_name} avatarColor={author.avatar_color} size={32} fontSize={12} />
                <View>
                  <Text style={[styles.authorName, { color: colors.foreground }]}>{author.full_name}</Text>
                  <Text style={[styles.authorTitle, { color: colors.mutedForeground }]}>{author.position}</Text>
                </View>
              </View>
            )}
            <Text style={[styles.date, { color: colors.mutedForeground }]}>
              {formatDate(ann.created_at)}
            </Text>
          </View>

          {ann.department_id && (
            <View style={[styles.deptBanner, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Feather name="layers" size={14} color={colors.mutedForeground} />
              <Text style={[styles.deptText, { color: colors.mutedForeground }]}>
                {getDepartmentName(ann.department_id)} Department
              </Text>
            </View>
          )}

          {/* Body */}
          <Text style={[styles.body, { color: colors.foreground }]}>{ann.content}</Text>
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
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  catTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  catText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 0.5 },
  scroll: {},
  colorBar: { height: 4, width: '100%' },
  content: { padding: 20, gap: 16 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 30 },
  metaRow: { gap: 10 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  authorName: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  authorTitle: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 1 },
  date: { fontFamily: 'Inter_400Regular', fontSize: 13 },
  deptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
  },
  deptText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 26 },
  notFound: { fontFamily: 'Inter_400Regular', fontSize: 16, padding: 24 },
});
