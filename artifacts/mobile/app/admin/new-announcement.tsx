import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { AnnouncementCategory } from '@/types';

const CATS: AnnouncementCategory[] = ['Company', 'Department', 'Event', 'Urgent'];
const CAT_COLORS: Record<string, string> = {
  Company: '#1B2B5E',
  Department: '#2563EB',
  Event: '#C9A84C',
  Urgent: '#DC2626',
};

export default function NewAnnouncementScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addAnnouncement, addNotification, departments } = useAppData();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory>('Company');
  const [deptId, setDeptId] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title');
      return;
    }
    if (!content.trim()) {
      Alert.alert('Required', 'Please enter content');
      return;
    }
    if (!user) return;

    setSubmitting(true);
    await addAnnouncement({
      title: title.trim(),
      content: content.trim(),
      author_id: user.id,
      category,
      department_id: category === 'Department' ? deptId : undefined,
    });
    await addNotification({
      user_id: 'all',
      title: title.trim(),
      message: content.trim().slice(0, 100) + (content.length > 100 ? '...' : ''),
      type: 'announcement',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitting(false);
    Alert.alert('Published', 'Announcement published successfully.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>New Announcement</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === 'web' ? 34 : 48 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Category */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Category</Text>
          <View style={styles.catGrid}>
            {CATS.map((cat) => {
              const active = category === cat;
              const cc = CAT_COLORS[cat];
              return (
                <Pressable
                  key={cat}
                  style={[styles.catBtn, { backgroundColor: active ? cc : colors.card, borderColor: active ? cc : colors.border }]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catBtnText, { color: active ? '#FFFFFF' : colors.foreground }]}>{cat}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Department (if Department category) */}
        {category === 'Department' && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.foreground }]}>Target Department</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={departments}
              keyExtractor={(d) => d.id}
              contentContainerStyle={{ gap: 8 }}
              renderItem={({ item }) => {
                const active = deptId === item.id;
                return (
                  <Pressable
                    style={[styles.deptChip, { backgroundColor: active ? colors.primary : colors.muted, borderColor: active ? colors.primary : colors.border }]}
                    onPress={() => setDeptId(item.id)}
                  >
                    <Text style={[styles.deptChipText, { color: active ? '#FFFFFF' : colors.mutedForeground }]}>
                      {item.name}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>
        )}

        {/* Title */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Announcement title..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          />
        </View>

        {/* Content */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Content</Text>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Write your announcement here..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.textarea, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: colors.primary, opacity: pressed || submitting ? 0.7 : 1 },
          ]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Feather name="send" size={16} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>{submitting ? 'Publishing...' : 'Publish Announcement'}</Text>
        </Pressable>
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
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  scroll: { padding: 20, gap: 0 },
  section: { marginBottom: 20 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginBottom: 10 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 9 },
  catBtnText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  deptChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  deptChipText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 15 },
  textarea: { borderWidth: 1, borderRadius: 12, padding: 14, fontFamily: 'Inter_400Regular', fontSize: 15, minHeight: 160 },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
  },
  submitBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#FFFFFF' },
});
