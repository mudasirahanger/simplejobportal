import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { COLORS, ui } from '@/lib/theme';
import Button from '@/components/Button';
import LoginPrompt from '@/components/LoginPrompt';

export default function ProfileScreen() {
  const { user, loading, logout } = useAuth();

  if (loading) return <View style={ui.center}><ActivityIndicator color={COLORS.primary} /></View>;
  if (!user) return <LoginPrompt text="Log in or create an account to apply for jobs." />;

  return (
    <View style={[ui.screen, { padding: 16, gap: 16 }]}>
      <View style={[ui.card, { alignItems: 'center' }]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.name?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={[ui.title, { fontSize: 20 }]}>{user.name}</Text>
        <Text style={ui.meta}>{user.email}</Text>
        <Text style={[ui.badge, styles.role]}>{user.role}</Text>
      </View>

      {user.role === 'employer' ? (
        <View style={[ui.card, { borderLeftWidth: 4, borderLeftColor: COLORS.info }]}>
          <Text style={ui.body}>Manage your jobs and applicants from the web dashboard.</Text>
        </View>
      ) : null}

      <Button title="Logout" variant="outline" onPress={logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '700' },
  role: { backgroundColor: '#e7f1ff', color: COLORS.primary, marginTop: 10, alignSelf: 'center' },
});