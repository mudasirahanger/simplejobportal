import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { ui } from '@/lib/theme';
import Button from '@/components/Button';
import FormInput from '@/components/FormInput';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (value) => setForm({ ...form, [key]: value });

  const submit = async () => {
    setSubmitting(true);
    setErrors({});
    setMessage('');
    try {
      await register({ ...form, email: form.email.trim(), role: 'candidate' });
      router.canGoBack() ? router.back() : router.replace('/');
    } catch (e) {
      setErrors(e.errors);
      if (!Object.keys(e.errors).length) setMessage(e.message);
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
        <Text style={ui.heading}>Find your next job 🚀</Text>
        {message ? <Text style={ui.error}>{message}</Text> : null}

        <FormInput label="Full name" value={form.name} onChangeText={set('name')} error={errors.name?.[0]} />
        <FormInput label="Email" value={form.email} onChangeText={set('email')} error={errors.email?.[0]}
          keyboardType="email-address" autoCapitalize="none" />
        <FormInput label="Password (min 8 characters)" value={form.password} onChangeText={set('password')}
          error={errors.password?.[0]} secureTextEntry />
        <FormInput label="Confirm password" value={form.password_confirmation}
          onChangeText={set('password_confirmation')} secureTextEntry />

        <Button title="Create account" onPress={submit} loading={submitting} />

        <Pressable onPress={() => router.replace('/login')} style={{ marginTop: 18 }}>
          <Text style={ui.link}>Already have an account? Login</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}