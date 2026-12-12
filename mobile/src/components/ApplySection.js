import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { COLORS, ui } from '@/lib/theme';
import Button from './Button';
import FormInput from './FormInput';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB, same limit as Laravel

export default function ApplySection({ job }) {
  const { user, token, loading } = useAuth();
  const [file, setFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);

  if (loading) return null;
  if (job.status !== 'open') return <Notice text="This job is no longer accepting applications." />;
  if (!user) {
    return (
      <View style={ui.card}>
        <Text style={[ui.body, { marginBottom: 12 }]}>Log in to apply for this job.</Text>
        <Button title="Login to apply" onPress={() => router.push('/login')} />
      </View>
    );
  }
  if (user.role !== 'candidate') return <Notice text="Only candidate accounts can apply to jobs." />;
  if (applied) return <Notice text="✅ Application submitted! Track it in My Applications." color={COLORS.success} />;

  const pickResume = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    const picked = result.assets[0];
    if (picked.size && picked.size > MAX_SIZE) {
      setError('Resume must be smaller than 5MB.');
      return;
    }
    setError('');
    setFile(picked);
  };

  const submit = async () => {
    if (!file) return setError('Please choose your resume.');
    setSubmitting(true);
    setError('');

    const body = new FormData();
    // React Native file upload format: { uri, name, type }
    body.append('resume', { uri: file.uri, name: file.name, type: file.mimeType ?? 'application/pdf' });
    if (coverLetter.trim()) body.append('cover_letter', coverLetter.trim());

    try {
      await api(`/jobs/${job.uuid}/apply`, { method: 'POST', token, body });
      setApplied(true);
    } catch (e) {
      setError(e.errors?.resume?.[0] ?? e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={ui.card}>
      <Text style={[ui.title, { marginBottom: 12 }]}>Apply for this job</Text>

      <Pressable onPress={pickResume} style={styles.picker}>
        <Ionicons name={file ? 'document-attach' : 'cloud-upload-outline'} size={22} color={COLORS.primary} />
        <Text style={styles.pickerText} numberOfLines={1}>
          {file ? file.name : 'Choose resume (PDF, DOC, DOCX – max 5MB)'}
        </Text>
      </Pressable>

      <FormInput
        label="Cover letter (optional)"
        value={coverLetter}
        onChangeText={setCoverLetter}
        multiline
        style={{ height: 120, textAlignVertical: 'top' }}
      />

      {error ? <Text style={ui.error}>{error}</Text> : null}
      <Button title="Submit application" onPress={submit} loading={submitting} />
    </View>
  );
}

function Notice({ text, color = COLORS.muted }) {
  return (
    <View style={[ui.card, { borderLeftWidth: 4, borderLeftColor: color }]}>
      <Text style={ui.body}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  picker: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, marginBottom: 14,
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: COLORS.primary, borderRadius: 10, backgroundColor: '#f3f8ff',
  },
  pickerText: { flex: 1, color: COLORS.primary, fontWeight: '500' },
});