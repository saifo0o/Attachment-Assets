import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { Document, DocumentCategory } from '@/types';

const CATEGORIES: Array<{ label: string; value: DocumentCategory | 'All' }> = [
  { label: 'All', value: 'All' },
  { label: 'SOPs', value: 'SOPs' },
  { label: 'HR Policies', value: 'HR Policies' },
  { label: 'Handbook', value: 'Employee Handbook' },
  { label: 'Forms', value: 'Forms' },
];

const CATEGORY_COLORS: Record<string, string> = {
  SOPs: '#2563EB',
  'HR Policies': '#7C3AED',
  'Employee Handbook': '#059669',
  Forms: '#D97706',
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function DocumentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { documents, deleteDocument } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<DocumentCategory | 'All'>('All');

  const filtered = useMemo(() => {
    return documents.filter((d) => {
      const matchSearch =
        !search ||
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCat === 'All' || d.category === selectedCat;
      return matchSearch && matchCat;
    });
  }, [documents, search, selectedCat]);

  const handleDelete = (doc: Document) => {
    Alert.alert('Delete Document', `Remove "${doc.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteDocument(doc.id),
      },
    ]);
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Documents</Text>
            <Text style={[styles.count, { color: colors.mutedForeground }]}>
              {filtered.length} file{filtered.length !== 1 ? 's' : ''}
            </Text>
          </View>
          {user?.role === 'admin' && (
            <Pressable
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/admin/new-document')}
            >
              <Feather name="upload" size={16} color="#FFFFFF" />
            </Pressable>
          )}
        </View>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search documents..." />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(item) => item.value}
          contentContainerStyle={styles.catList}
          style={{ marginTop: 12 }}
          renderItem={({ item }) => {
            const active = selectedCat === item.value;
            return (
              <Pressable
                style={[
                  styles.catChip,
                  { backgroundColor: active ? colors.primary : colors.muted, borderColor: active ? colors.primary : colors.border },
                ]}
                onPress={() => setSelectedCat(item.value as DocumentCategory | 'All')}
              >
                <Text style={[styles.catChipText, { color: active ? '#FFFFFF' : colors.mutedForeground }]}>
                  {item.label}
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
        renderItem={({ item }) => (
          <DocCard
            doc={item}
            isAdmin={user?.role === 'admin'}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="folder" title="No documents found" subtitle="Try a different search or category" />
        }
        scrollEnabled={!!filtered.length}
      />
    </View>
  );
}

function DocCard({
  doc,
  isAdmin,
  onDelete,
}: {
  doc: Document;
  isAdmin: boolean;
  onDelete: () => void;
}) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[doc.category] ?? '#1B2B5E';

  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.docIconWrap, { backgroundColor: catColor + '18' }]}>
        <Feather name="file-text" size={22} color={catColor} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.catRow}>
          <View style={[styles.catTag, { backgroundColor: catColor + '18' }]}>
            <Text style={[styles.catTagText, { color: catColor }]}>{doc.category}</Text>
          </View>
          <Text style={[styles.fileSize, { color: colors.mutedForeground }]}>{doc.file_size}</Text>
        </View>
        <Text style={[styles.docTitle, { color: colors.foreground }]}>{doc.title}</Text>
        <Text style={[styles.docDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
          {doc.description}
        </Text>
        <Text style={[styles.docDate, { color: colors.mutedForeground }]}>
          Added {formatDate(doc.created_at)}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <Pressable
          style={({ pressed }) => [
            styles.dlBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => Alert.alert('Download', `"${doc.title}" will be downloaded. (Demo: no real file.)`)}
        >
          <Feather name="download" size={14} color="#FFFFFF" />
        </Pressable>
        {isAdmin && (
          <Pressable
            style={({ pressed }) => [styles.delBtn, { opacity: pressed ? 0.7 : 1 }]}
            onPress={onDelete}
          >
            <Feather name="trash-2" size={14} color="#DC2626" />
          </Pressable>
        )}
      </View>
    </View>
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
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  count: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catList: { gap: 8, paddingRight: 16 },
  catChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  catChipText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  listContent: { padding: 16, gap: 10 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    gap: 12,
  },
  docIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 4 },
  catRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  catTag: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  catTagText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  fileSize: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  docTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  docDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  docDate: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  cardActions: { gap: 8, alignItems: 'center', justifyContent: 'center' },
  dlBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
