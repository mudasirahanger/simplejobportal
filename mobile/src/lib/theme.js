import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#0d6efd',
  background: '#f8f9fa',
  card: '#ffffff',
  text: '#212529',
  muted: '#6c757d',
  border: '#dee2e6',
  success: '#198754',
  danger: '#dc3545',
  info: '#0dcaf0',
};

// Shared styles used across screens
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  card: { backgroundColor: COLORS.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  heading: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.text },
  error: { color: COLORS.danger, marginBottom: 12 },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 40 },
  link: { color: COLORS.primary, textAlign: 'center', fontWeight: '600' },
  badge: {
    alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    fontSize: 12, fontWeight: '600', overflow: 'hidden', textTransform: 'capitalize',
  },
});