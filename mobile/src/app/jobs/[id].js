import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import { JOB_TYPES, formatDate, formatSalary } from '@/lib/format';
import { COLORS, ui } from '@/lib/theme';
import CompanyLogo from '@/components/CompanyLogo';
import ApplySection from '@/components/ApplySection';

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams(); // the job's uuid from the URL
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/jobs/${id}`).then(setJob).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <View style={ui.center}><Text style={ui.error}>{error}</Text></View>;
  if (!job) return <View style={ui.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}>
      <Stack.Screen options={{ title: job.company.name }} />

      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <View style={ui.card}>
          <View style={styles.header}>
            <CompanyLogo company={job.company} size={60} />
            <View style={{ flex: 1 }}>
              <Text style={[ui.title, { fontSize: 19 }]}>{job.title}</Text>
              <Text style={ui.meta}>{job.company.name} · {job.location}</Text>
            </View>
          </View>

          <View style={styles.tags}>
            <Text style={[ui.badge, styles.tag]}>{JOB_TYPES[job.type]}</Text>
            {job.category ? <Text style={[ui.badge, styles.tag]}>{job.category.name}</Text> : null}
          </View>
          <Text style={styles.salary}>{formatSalary(job.salary_min, job.salary_max)}</Text>

          <Text style={styles.section}>Job description</Text>
          <Text style={ui.body}>{job.description}</Text>

          <Text style={[ui.meta, { marginTop: 14 }]}>
            Posted {formatDate(job.created_at)}
            {job.deadline ? ` · Apply before ${formatDate(job.deadline)}` : ''}
          </Text>
        </View>

        {job.company.description ? (
          <View style={ui.card}>
            <Text style={styles.section}>About {job.company.name}</Text>
            <Text style={ui.body}>{job.company.description}</Text>
          </View>
        ) : null}

        <ApplySection job={job} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tags: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  tag: { backgroundColor: '#e7f1ff', color: COLORS.primary },
  salary: { color: COLORS.success, fontWeight: '700', fontSize: 15 },
  section: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 16, marginBottom: 6 },
});