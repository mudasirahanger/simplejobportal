import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { ui } from '@/lib/theme';
import Button from '@/components/Button';
import FormInput from '@/components/FormInput';

export default function LoginScreen() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      await login(form.email.trim(), form.password);
      router.canGoBack() ? router.back() : router.replace('/');
    } catch (e) {
      setError(e.errors?.email?.[0] ?? e.message);
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Text style={ui.heading}>Welcome back 👋</Text>
        {error ? <Text style={ui.error}>{error}</Text> : null}

        <FormInput label="Email" value={form.email} onChangeText={(email) => setForm({ ...form, email })}
          keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <FormInput label="Password" value={form.password} onChangeText={(password) => setForm({ ...form, password })}
          secureTextEntry />

        <Button title="Login" onPress={submit} loading={submitting} />

        <Pressable onPress={() => router.replace('/register')} style={{ marginTop: 18 }}>
          <Text style={ui.link}>New here? Create an account</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}