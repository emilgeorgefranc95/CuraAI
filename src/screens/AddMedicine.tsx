import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';
import { MedicineType } from '../types';

const TYPES: { label: string; value: MedicineType }[] = [
  { label: 'Tablet', value: 'tablet' },
  { label: 'Injection', value: 'injection' },
  { label: 'Capsule', value: 'capsule' },
  { label: 'Syrup', value: 'syrup' },
  { label: 'Inhaler', value: 'inhaler' },
];

const MEAL_SLOTS = [
  { label: 'Morning', time: '08:00', display: '08:00 AM', anchor: 'breakfast' as const },
  { label: 'Afternoon', time: '13:00', display: '1:00 PM', anchor: 'lunch' as const },
  { label: 'Evening', time: '19:30', display: '7:30 PM', anchor: 'dinner' as const },
  { label: 'Bedtime', time: '22:00', display: '10:00 PM', anchor: undefined },
];

export default function AddMedicine({ navigation, route }: any) {
  const { userId, isOnboarding } = route.params || {};
  const [name, setName] = useState('');
  const [type, setType] = useState<MedicineType>('tablet');
  const [dosage, setDosage] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [stockCount, setStockCount] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<number[]>([0]);
  const [loading, setLoading] = useState(false);

  const toggleSlot = (i: number) => {
    setSelectedSlots(prev =>
      prev.includes(i) ? prev.filter(s => s !== i) : [...prev, i]
    );
  };

  const handleAdd = async () => {
    if (!name.trim() || !dosage.trim()) return;
    setLoading(true);
    try {
      const schedules = selectedSlots.map(i => ({
        time: MEAL_SLOTS[i].time,
        meal_anchor: MEAL_SLOTS[i].anchor,
      }));
      await api.createMedicine(userId, {
        name: name.trim(),
        type,
        dosage: dosage.trim(),
        frequency_type: 'daily',
        doctor_name: doctorName.trim() || undefined,
        stock_count: stockCount ? parseInt(stockCount, 10) : undefined,
        stock_total: stockCount ? parseInt(stockCount, 10) : undefined,
        expiry_date: expiryDate.trim() || undefined,
        schedules,
      });
    } catch (e) {
      // offline mode
    }
    setLoading(false);

    if (isOnboarding) {
      await AsyncStorage.setItem('onboarded', 'true');
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add medicine</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.label}>Medicine name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Metformin"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Type</Text>
          <View style={styles.typeRow}>
            {TYPES.map(t => (
              <TouchableOpacity
                key={t.value}
                style={[styles.typePill, type === t.value && styles.typePillActive]}
                onPress={() => setType(t.value)}
              >
                <Text style={[styles.typePillText, type === t.value && styles.typePillTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Dosage</Text>
          <TextInput
            style={styles.input}
            value={dosage}
            onChangeText={setDosage}
            placeholder="e.g. 500mg"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Prescribing doctor (optional)</Text>
          <TextInput
            style={styles.input}
            value={doctorName}
            onChangeText={setDoctorName}
            placeholder="e.g. Dr. Elena Vance"
            placeholderTextColor={colors.textMuted}
          />

          <Text style={styles.label}>Stock count (optional)</Text>
          <TextInput
            style={styles.input}
            value={stockCount}
            onChangeText={setStockCount}
            placeholder="e.g. 30"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Expiry date (optional)</Text>
          <TextInput
            style={styles.input}
            value={expiryDate}
            onChangeText={setExpiryDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>When do you take it?</Text>
          <View style={styles.slotGrid}>
            {MEAL_SLOTS.map((slot, i) => (
              <TouchableOpacity
                key={slot.label}
                style={[styles.slotPill, selectedSlots.includes(i) && styles.slotPillActive]}
                onPress={() => toggleSlot(i)}
              >
                <Text style={[styles.slotLabel, selectedSlots.includes(i) && styles.slotLabelActive]}>
                  {slot.label}
                </Text>
                <Text style={[styles.slotTime, selectedSlots.includes(i) && styles.slotTimeActive]}>
                  {slot.display}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, shadows.button, (!name.trim() || !dosage.trim()) && styles.buttonDisabled]}
          onPress={handleAdd}
          disabled={!name.trim() || !dosage.trim() || loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Adding...' : isOnboarding ? 'Confirm & Start' : 'Add Medicine'}
          </Text>
        </TouchableOpacity>
        {isOnboarding && (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={async () => {
              await AsyncStorage.setItem('onboarded', 'true');
              navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
            }}
          >
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        )}
      </View>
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
  headerTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16, ...shadows.card as any },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8, marginTop: 12 },
  input: { fontSize: 17, color: colors.text, borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 8 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typePill: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  typePillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  typePillText: { fontSize: 14, color: colors.textSecondary },
  typePillTextActive: { color: colors.textOnPrimary, fontWeight: '600' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotPill: {
    width: '47%' as any, alignItems: 'center', paddingVertical: 14, borderRadius: 14,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
  },
  slotPillActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  slotLabel: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  slotLabelActive: { color: colors.primary },
  slotTime: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  slotTimeActive: { color: colors.primaryDark },
  footer: { paddingHorizontal: 24, paddingBottom: 32 },
  button: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
  skipButton: { alignItems: 'center', marginTop: 16 },
  skipText: { fontSize: 15, color: colors.primary, fontWeight: '500' },
});
