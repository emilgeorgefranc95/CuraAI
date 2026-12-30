import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const NOTIFY_OPTIONS = [
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '2 hours', value: 120 },
];

export default function CaregiverSettingsScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notifyAfter, setNotifyAfter] = useState(30);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        try {
          const data = await api.getCaregiver(userId);
          if (data) {
            setName(data.caregiver_name || '');
            setPhone(data.caregiver_phone || '');
            setEmail(data.caregiver_email || '');
            setNotifyAfter(data.caregiver_notify_after_min || 30);
          }
        } catch {}
      }
    })();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        await api.updateCaregiver(userId, {
          caregiver_name: name.trim() || undefined,
          caregiver_phone: phone.trim() || undefined,
          caregiver_email: email.trim() || undefined,
          caregiver_notify_after_min: notifyAfter,
        });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      Alert.alert('Error', 'Could not save caregiver settings.');
    }
    setLoading(false);
  };

  const handleRemove = () => {
    Alert.alert('Remove Caregiver', 'Are you sure you want to remove the caregiver?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            await api.updateCaregiver(userId, {
              caregiver_name: undefined,
              caregiver_phone: undefined,
              caregiver_email: undefined,
            });
            setName(''); setPhone(''); setEmail('');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Caregiver Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.infoCard, shadows.card]}>
          <Text style={styles.infoEmoji}>{'\u2764\ufe0f'}</Text>
          <Text style={styles.infoTitle}>What is a caregiver?</Text>
          <Text style={styles.infoDesc}>
            A caregiver is someone who cares about you — a spouse, family member, or friend.
            If you miss a dose for too long, CuraAI will notify them so they can gently remind you.
          </Text>
        </View>

        <View style={[styles.formCard, shadows.card]}>
          <Text style={styles.label}>Caregiver name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Christy"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 98765 43210"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Email (optional)</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="caregiver@email.com"
            placeholderTextColor={colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Notify caregiver if dose missed for</Text>
          <View style={styles.optionRow}>
            {NOTIFY_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.optionPill, notifyAfter === opt.value && styles.optionPillActive]}
                onPress={() => setNotifyAfter(opt.value)}
              >
                <Text style={[styles.optionText, notifyAfter === opt.value && styles.optionTextActive]}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, shadows.button, (!name.trim() && !phone.trim()) && { opacity: 0.5 }]}
          onPress={handleSave}
          disabled={loading || (!name.trim() && !phone.trim())}
        >
          <Text style={styles.saveBtnText}>{saved ? '\u2713 Saved!' : loading ? 'Saving...' : 'Save Caregiver'}</Text>
        </TouchableOpacity>

        {(name.trim() || phone.trim()) && (
          <TouchableOpacity style={styles.removeBtn} onPress={handleRemove}>
            <Text style={styles.removeBtnText}>Remove Caregiver</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8,
  },
  backText: { fontSize: 28, color: colors.text },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  infoCard: {
    backgroundColor: '#FFF3E0', borderRadius: 16, padding: 20, marginBottom: 16,
    alignItems: 'center',
  },
  infoEmoji: { fontSize: 36, marginBottom: 8 },
  infoTitle: { fontSize: 18, fontWeight: '700', color: '#E65100', marginBottom: 8 },
  infoDesc: { fontSize: 14, color: '#BF360C', textAlign: 'center', lineHeight: 20 },
  formCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, marginTop: 12 },
  input: { fontSize: 17, color: colors.text, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 8 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  optionPill: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  optionPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 14, color: colors.textSecondary },
  optionTextActive: { color: '#fff', fontWeight: '600' },
  saveBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  removeBtn: { alignItems: 'center', marginTop: 16 },
  removeBtnText: { color: colors.danger, fontSize: 15, fontWeight: '500' },
});
