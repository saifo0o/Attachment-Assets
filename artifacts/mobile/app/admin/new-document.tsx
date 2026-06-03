import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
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
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { DocumentCategory } from '@/types';

const CATS: DocumentCategory[] = ['SOPs', 'HR Policies', 'Employee Handbook', 'Forms'];

export default function NewDocumentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addDocument, addNotification } = useAppData();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('SOPs');
  const [submitting, setSubmitting] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const handleSubmit = async () => {
    if (!title.trim()) { Alert.alert('Required', 'Please enter a title'); return; }
    if (!description.trim()) { Alert.alert('Required', 'Please enter a description'); return; }
    if (!user) return;

    setSubmitting(true);
    await addDocument({
      title: title.trim(),
      description: description.trim(),
      category,
      file_url: `https://example.com/docs/${title.trim().toLowerCase().replace(/\s+/g, '-')}.pdf`,
      file_type: 'PDF',
      file_size: '—',
      uploaded_by: user.id,
    });
    await addNotification({
      user_id: 'all',
      title: `New Document: ${title.trim()}`,
      message: `A new ${category} document has been uploaded to the Document Library.`,
      type: 'document',
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitting(false);
    Alert.alert('Uploaded', 'Document added to the library.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Upload Document</Text>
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
              return (
                <Pressable
                  key={cat}
                  style={[
                    styles.catBtn,
                    { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catBtnText, { color: active ? '#FFFFFF' : colors.foreground }]}>{cat}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Document Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Guest Check-In SOP 2025"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Brief description of this document..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.textarea, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Simulated upload */}
        <View style={[styles.uploadBox, { borderColor: colors.border, backgroundColor: colors.muted }]}>
          <Feather name="upload-cloud" size={28} color={colors.mutedForeground} />
          <Text style={[styles.uploadText, { color: colors.mutedForeground }]}>
            File upload (demo mode — URL auto-generated)
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: colors.primary, opacity: pressed || submitting ? 0.7 : 1 },
          ]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Feather name="upload" size={16} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>{submitting ? 'Saving...' : 'Add to Library'}</Text>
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
  catBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 9 },
  catBtnText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 15 },
  textarea: { borderWidth: 1, borderRadius: 12, padding: 14, fontFamily: 'Inter_400Regular', fontSize: 15, minHeight: 100 },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  uploadText: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center' },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
  },
  submitBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#FFFFFF' },
});
