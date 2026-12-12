import { Text, View } from 'react-native';
import { router } from 'expo-router';
import Button from './Button';
import { ui } from '@/lib/theme';

export default function LoginPrompt({ text }) {
  return (
    <View style={ui.center}>
      <Text style={[ui.body, { textAlign: 'center', marginBottom: 20 }]}>{text}</Text>
      <Button title="Login" onPress={() => router.push('/login')} style={{ alignSelf: 'stretch' }} />
      <Button title="Create account" variant="outline" onPress={() => router.push('/register')}
        style={{ alignSelf: 'stretch', marginTop: 10 }} />
    </View>
  );
}