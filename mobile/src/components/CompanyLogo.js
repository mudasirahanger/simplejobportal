import { Image, Text, View } from 'react-native';
import { COLORS } from '@/lib/theme';
import { storageUrl } from '@/lib/format';

export default function CompanyLogo({ company, size = 52 }) {
  const url = storageUrl(company?.logo);
  const box = { width: size, height: size, borderRadius: 10 };

  if (url) {
    return <Image source={{ uri: url }} style={[box, { borderWidth: 1, borderColor: COLORS.border }]} />;
  }
  return (
    <View style={[box, { backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size / 2.5 }}>{company?.name?.[0] ?? '?'}</Text>
    </View>
  );
}