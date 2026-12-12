import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { STATUS_COLORS, formatDate } from '@/lib/format';
import { COLORS, ui } from '@/lib/theme';
import LoginPrompt from '@/components/LoginPrompt';

export default function ApplicationsScreen() {
  const { user, token, loading } = useAuth();
  const [applications, setApplications] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const isCandidate = user?.role === 'candidate';

  const load = useCallback(async () => {
    try {
      setApplications(await api('/my-applications', { token }));
      setError('');
    } catch (e) {
      setError(e.message);
      setApplications([]);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      if (isCandidate) load();
    }, [isCandidate, load])
  );

  if (loading) return <View style={ui.center}><ActivityIndicator color={COLORS.primary} /></View>;
  if (!user) return <LoginPrompt text="Log in to see the jobs you've applied for." />;
  if (!isCandidate) {
    return <View style={ui.center}><Text style={ui.body}>Applications are only for candidate accounts.</Text></View>;
  }
  if (!applications) return <View style={ui.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <FlatList
      style={ui.screen}
      data={applications}
      keyExtractor={(a) => String(a.id)}
      contentContainerStyle={{ padding: 16 }}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={<Text style={ui.empty}>{error || "You haven't applied to any jobs yet."}</Text>}
      renderItem={({ item }) => (
        <Pressable style={[ui.card, styles.row]} onPress={() => router.push(`/jobs/${item.job.uuid}`)}>
          <View style={{ flex: 1 }}>
            <Text style={ui.title}>{item.job.title}</Text>
            <Text style={ui.meta}>{item.job.company.name} · Applied {formatDate(item.created_at)}</Text>
          </View>
          <Text style={[ui.badge, { backgroundColor: STATUS_COLORS[item.status], color: '#fff' }]}>
            {item.status}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
});