import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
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
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { AppNotification, NotificationType } from '@/types';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const TYPE_ICONS: Record<NotificationType, React.ComponentProps<typeof Feather>['name']> = {
  announcement: 'bell',
  leave: 'calendar',
  document: 'file-text',
  system: 'info',
};

const TYPE_COLORS: Record<NotificationType, string> = {
  announcement: '#1B2B5E',
  leave: '#059669',
  document: '#D97706',
  system: '#6B7280',
};

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppData();

  const myNotifs = useMemo(
    () =>
      notifications
        .filter((n) => n.user_id === (user?.id ?? '') || n.user_id === 'all')
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [notifications, user]
  );

  const unreadCount = myNotifs.filter((n) => !n.read_status).length;

  const handlePress = (n: AppNotification) => {
    markNotificationRead(n.id);
    if (n.type === 'announcement' && n.ref_id) {
      router.push(`/announcements/${n.ref_id}` as never);
    } else if (n.type === 'leave' && n.ref_id) {
      router.push(`/leave/${n.ref_id}` as never);
    }
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
            {unreadCount > 0 && (
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {unreadCount} unread
              </Text>
            )}
          </View>
          {unreadCount > 0 && (
            <Pressable onPress={() => user && markAllNotificationsRead(user.id)}>
              <Text style={[styles.markAll, { color: colors.primary }]}>Mark all read</Text>
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={myNotifs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === 'web' ? 34 : 100 },
        ]}
        renderItem={({ item }) => (
          <NotifItem notif={item} onPress={() => handlePress(item)} />
        )}
        ListEmptyComponent={
          <EmptyState icon="bell" title="All caught up" subtitle="No notifications yet" />
        }
        scrollEnabled={!!myNotifs.length}
      />
    </View>
  );
}

function NotifItem({ notif, onPress }: { notif: AppNotification; onPress: () => void }) {
  const colors = useColors();
  const iconColor = TYPE_COLORS[notif.type];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.item,
        {
          backgroundColor: notif.read_status ? colors.card : `${iconColor}08`,
          borderColor: notif.read_status ? colors.border : `${iconColor}30`,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
      onPress={onPress}
    >
      <View style={[styles.iconWrap, { backgroundColor: `${iconColor}18` }]}>
        <Feather name={TYPE_ICONS[notif.type]} size={18} color={iconColor} />
      </View>
      <View style={styles.body}>
        <View style={styles.bodyTop}>
          <Text style={[styles.itemTitle, { color: colors.foreground }]} numberOfLines={1}>
            {notif.title}
          </Text>
          {!notif.read_status && <View style={[styles.dot, { backgroundColor: iconColor }]} />}
        </View>
        <Text style={[styles.itemMsg, { color: colors.mutedForeground }]} numberOfLines={2}>
          {notif.message}
        </Text>
        <Text style={[styles.time, { color: colors.mutedForeground }]}>{timeAgo(notif.created_at)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 14, borderBottomWidth: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  markAll: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  listContent: { padding: 16, gap: 8 },
  item: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 3 },
  bodyTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  itemTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  itemMsg: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  time: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 2 },
});
