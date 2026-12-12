import { Stack } from 'expo-router';
import { AuthProvider } from '@/context/AuthContext';
import { COLORS } from '@/lib/theme';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: '#fff',
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="jobs/[id]" options={{ title: 'Job details' }} />
        <Stack.Screen name="login" options={{ title: 'Login', presentation: 'modal' }} />
        <Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} />
      </Stack>
    </AuthProvider>
  );
}