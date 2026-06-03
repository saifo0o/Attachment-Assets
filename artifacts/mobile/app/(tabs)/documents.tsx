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
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { Document, DocumentCategory } from '@/types';

const CATEGORIES: Array<{ label: string; value: DocumentCategory | 'All'; icon: React.ComponentProps<typeof Feather>['name'] }> = [
  { label: 'All', value: 'All', icon: 'grid' },
  { label: 'SOPs', value: 'SOPs', icon: 'list' },
  { label: 'HR Policies', value: 'HR Policies', icon: 'shield' },
  { label: 'Handbook', value: 'Employee Handbook', icon: 'book-open' },
  { label: 'Forms', value: 'Forms', icon: 'file' },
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

function webConfirm(message: string): boolean {
  if (Platform.OS === 'web') return window.confirm(message);
  return true;
}

export default function DocumentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { documents, deleteDocument } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<DocumentCategory | 'All'>('All');
  const [refreshing, setRefreshing] = useState(false);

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

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleDelete = (doc: Document) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Remove "${doc.title}"?`)) {
        deleteDocument(doc.id);
      }
    } else {
      const { Alert } = require('react-native');
      Alert.alert('Delete Document', `Remove "${doc.title}"?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteDocument(doc.id) },
      ]);
    }
  };

  const handleDownload = (doc: Document) => {
    if (Platform.OS === 'web') {
      window.alert(`"${doc.title}" would be downloaded. (Demo: no real file.)`);
    } else {
      const { Alert } = require('react-native');
      Alert.alert('Download', `"${doc.title}" will be downloaded. (Demo: no real file.)`);
    }
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 12, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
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
              <Text style={styles.addBtnText}>Upload</Text>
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
                <Feather name={item.icon} size={12} color={active ? '#FFFFFF' : colors.mutedForeground} />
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
          <DocCard
            doc={item}
            isAdmin={user?.role === 'admin'}
            onDelete={() => handleDelete(item)}
            onDownload={() => handleDownload(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState icon="folder" title="No documents found" subtitle="Try a different search or category" />
        }
      />
    </View>
  );
}

function DocCard({
  doc,
  isAdmin,
  onDelete,
  onDownload,
}: {
  doc: Document;
  isAdmin: boolean;
  onDelete: () => void;
  onDownload: () => void;
}) {
  const colors = useColors();
  const catColor = CATEGORY_COLORS[doc.category] ?? '#1B2B5E';
  const scale = React.useRef(new Animated.Value(1)).current;

  return (
    <Animated.View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, transform: [{ scale }] }]}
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
        <View style={styles.actionRow}>
          <Pressable
            style={({ pressed }) => [styles.dlBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
            onPress={onDownload}
          >
            <Feather name="download" size={13} color="#FFFFFF" />
            <Text style={styles.dlBtnText}>Download</Text>
          </Pressable>
          {isAdmin && (
            <Pressable
              style={({ pressed }) => [styles.delBtn, { opacity: pressed ? 0.7 : 1 }]}
              onPress={onDelete}
            >
              <Feather name="trash-2" size={13} color="#DC2626" />
              <Text style={styles.delBtnText}>Delete</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24 },
  count: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#FFFFFF' },
  catList: { gap: 8, paddingRight: 16 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  catChipText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  listContent: { padding: 16, gap: 12 },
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
    flexShrink: 0,
  },
  cardBody: { flex: 1, gap: 4 },
  catRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  catTag: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  catTagText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  fileSize: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  docTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  docDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  docDate: { fontFamily: 'Inter_400Regular', fontSize: 11 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  dlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dlBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#FFFFFF' },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  delBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#DC2626' },
});
