import { Pressable, StyleSheet, Text, View } from 'react-native';
import CompanyLogo from './CompanyLogo';
import { COLORS, ui } from '@/lib/theme';
import { JOB_TYPES, formatSalary } from '@/lib/format';

export default function JobCard({ job, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [ui.card, styles.row, pressed && { opacity: 0.7 }]}>
      <CompanyLogo company={job.company} />
      <View style={{ flex: 1 }}>
        <Text style={ui.title} numberOfLines={2}>{job.title}</Text>
        <Text style={ui.meta}>{job.company?.name} · {job.location}</Text>
        <View style={styles.tags}>
          <Text style={[ui.badge, styles.typeBadge]}>{JOB_TYPES[job.type]}</Text>
          <Text style={styles.salary}>{formatSalary(job.salary_min, job.salary_max)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  typeBadge: { backgroundColor: '#e7f1ff', color: COLORS.primary },
  salary: { color: COLORS.success, fontWeight: '600', fontSize: 13 },
});