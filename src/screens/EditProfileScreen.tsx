import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function EditProfileScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [wakeTime, setWakeTime] = useState('7:00 AM');
  const [bedTime, setBedTime] = useState('10:30 PM');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      try {
        const user = await api.getUser(userId);
        setName(user.name || '');
        setAge(user.age?.toString() || '');
        setWeightKg(user.weight_kg?.toString() || '');
        setHeightCm(user.height_cm?.toString() || '');
        setBloodType(user.blood_type || '');
        setAllergies(user.allergies || '');
        setEmergencyName(user.emergency_contact_name || '');
        setEmergencyPhone(user.emergency_contact_phone || '');
        if (user.wake_time) setWakeTime(user.wake_time);
        if (user.bed_time) setBedTime(user.bed_time);
      } catch {}
    })();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      await api.updateUser(userId, {
        name: name.trim(),
        age: age ? parseInt(age) : null,
        weight_kg: weightKg ? parseFloat(weightKg) : null,
        height_cm: heightCm ? parseFloat(heightCm) : null,
        blood_type: bloodType.trim() || null,
        allergies: allergies.trim() || null,
        emergency_contact_name: emergencyName.trim() || null,
        emergency_contact_phone: emergencyPhone.trim() || null,
      });
      await AsyncStorage.setItem('userName', name.trim());
      Alert.alert('Saved', 'Your profile has been updated.');
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', 'Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 28 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Information</Text>

            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={colors.textMuted} />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Age</Text>
                <TextInput style={styles.input} value={age} onChangeText={setAge} placeholder="30" placeholderTextColor={colors.textMuted} keyboardType="numeric" />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput style={styles.input} value={weightKg} onChangeText={setWeightKg} placeholder="70" placeholderTextColor={colors.textMuted} keyboardType="numeric" />
              </View>
              <View style={{ width: 16 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput style={styles.input} value={heightCm} onChangeText={setHeightCm} placeholder="170" placeholderTextColor={colors.textMuted} keyboardType="numeric" />
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Medical Information</Text>

            <Text style={styles.label}>Blood Type</Text>
            <View style={styles.chipRow}>
              {BLOOD_TYPES.map(bt => (
                <TouchableOpacity
                  key={bt}
                  style={[styles.chip, bloodType === bt && styles.chipActive]}
                  onPress={() => setBloodType(bt)}
                >
                  <Text style={[styles.chipText, bloodType === bt && styles.chipTextActive]}>{bt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Allergies</Text>
            <TextInput
              style={[styles.input, { minHeight: 60 }]}
              value={allergies}
              onChangeText={setAllergies}
              placeholder="e.g., Penicillin, Sulfa drugs"
              placeholderTextColor={colors.textMuted}
              multiline
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>

            <Text style={styles.label}>Contact Name</Text>
            <TextInput style={styles.input} value={emergencyName} onChangeText={setEmergencyName} placeholder="Name" placeholderTextColor={colors.textMuted} />

            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} value={emergencyPhone} onChangeText={setEmergencyPhone} placeholder="+91 98765 43210" placeholderTextColor={colors.textMuted} keyboardType="phone-pad" />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, shadows.button]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save Profile'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  backText: { fontSize: 28, color: colors.text },
  headerTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 20,
    marginBottom: 16, ...shadows.card as any,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 6 },
  input: {
    fontSize: 16, color: colors.text, borderBottomWidth: 1,
    borderBottomColor: colors.border, paddingVertical: 8, marginBottom: 16,
  },
  row: { flexDirection: 'row' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '500', color: colors.textSecondary },
  chipTextActive: { color: colors.textOnPrimary },
  saveButton: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 8 },
  saveButtonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
});
