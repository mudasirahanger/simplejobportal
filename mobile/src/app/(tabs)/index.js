import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/lib/api';
import { JOB_TYPES, toQuery } from '@/lib/format';
import { COLORS, ui } from '@/lib/theme';
import JobCard from '@/components/JobCard';

export default function JobsScreen() {
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState({ page: 1, lastPage: 1, total: 0 });
  const [searchText, setSearchText] = useState('');            // what the user is typing
  const [filters, setFilters] = useState({ search: '', type: '' }); // what is applied
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(
    async (page) => {
      const res = await api(`/jobs?${toQuery({ ...filters, page })}`);
      setJobs((prev) => (page === 1 ? res.data : [...prev, ...res.data]));
      setMeta({ page: res.current_page, lastPage: res.last_page, total: res.total });
    },
    [filters]
  );

  // Load page 1 whenever the filters change
  useEffect(() => {
    setLoading(true);
    setError('');
    fetchJobs(1)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [fetchJobs]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchJobs(1);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setRefreshing(false);
    }
  };

  // Infinite scroll: load the next page when the user nears the bottom
  const onEndReached = async () => {
    if (loading || loadingMore || meta.page >= meta.lastPage) return;
    setLoadingMore(true);
    try {
      await fetchJobs(meta.page + 1);
    } catch {}
    setLoadingMore(false);
  };

  const applySearch = () => setFilters((f) => ({ ...f, search: searchText.trim() }));
  const clearSearch = () => {
    setSearchText('');
    setFilters((f) => ({ ...f, search: '' }));
  };

  return (
    <View style={ui.screen}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search jobs…"
          placeholderTextColor={COLORS.muted}
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
          onSubmitEditing={applySearch}
        />
        {searchText ? (
          <Pressable onPress={clearSearch}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
        contentContainerStyle={styles.chips}>
        {[['', 'All'], ...Object.entries(JOB_TYPES)].map(([value, label]) => {
          const active = filters.type === value;
          return (
            <Pressable key={value || 'all'} onPress={() => setFilters((f) => ({ ...f, type: value }))}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && { color: '#fff' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.uuid}
          renderItem={({ item }) => <JobCard job={item} onPress={() => router.push(`/jobs/${item.uuid}`)} />}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={<Text style={[ui.meta, { marginBottom: 10 }]}>{meta.total} jobs found</Text>}
          ListEmptyComponent={<Text style={ui.empty}>{error || 'No jobs match your search.'}</Text>}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={COLORS.primary} /> : null}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8, margin: 16, marginBottom: 10, paddingHorizontal: 14,
    backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: COLORS.border, backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontWeight: '500' },
});