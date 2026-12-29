import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function SetupProfile({ navigation, route }: any) {
  const companion = route.params?.companion;
  const [name, setName] = useState('');
  const [age, setAge] = useState(34);
  const [wakeTime, setWakeTime] = useState('7:00 AM');
  const [bedTime, setBedTime] = useState('10:30 PM');
  const [breakfast, setBreakfast] = useState('8:00 AM');
  const [lunch, setLunch] = useState('1:00 PM');
  const [dinner, setDinner] = useState('7:30 PM');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const user = await api.createUser({
        name: name.trim(),
        age,
        wake_time: '07:00',
        bed_time: '22:30',
        breakfast_time: '08:00',
        lunch_time: '13:00',
        dinner_time: '19:30',
        companion_name: companion?.name || 'Kiora',
      });
      await AsyncStorage.setItem('userId', user.id);
      await AsyncStorage.setItem('userName', name.trim());
      await AsyncStorage.setItem('companionName', companion?.name || 'Kiora');
      await AsyncStorage.setItem('companionEmoji', companion?.emoji || '👩‍💼');
      navigation.navigate('AddMedicine', { userId: user.id, isOnboarding: true });
    } catch (e) {
      await AsyncStorage.setItem('userId', 'demo-user');
      await AsyncStorage.setItem('userName', name.trim());
      await AsyncStorage.setItem('companionName', companion?.name || 'Kiora');
      await AsyncStorage.setItem('companionEmoji', companion?.emoji || '👩‍💼');
      navigation.navigate('AddMedicine', { userId: 'demo-user', isOnboarding: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.step}>Step 1 of 2</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>About you</Text>
        <Text style={styles.subtitle}>Let's align reminders with your natural daily rhythm.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.textMuted}
          />

          <View style={styles.ageRow}>
            <View>
              <Text style={styles.label}>Age</Text>
              <Text style={styles.ageHint}>Helps tailor dosage guidance</Text>
            </View>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setAge(Math.max(1, age - 1))}>
                <Text style={styles.stepperText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.ageValue}>{age}</Text>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setAge(age + 1)}>
                <Text style={styles.stepperText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.timeRow}>
            <View style={styles.timeItem}>
              <Text style={styles.label}>Wake-up time</Text>
              <View style={styles.timePill}>
                <Text style={styles.timeIcon}>☀️</Text>
                <Text style={styles.timeText}>{wakeTime}</Text>
              </View>
            </View>
            <View style={styles.timeItem}>
              <Text style={styles.label}>Bedtime</Text>
              <View style={styles.timePill}>
                <Text style={styles.timeIcon}>🌙</Text>
                <Text style={styles.timeText}>{bedTime}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Meal times</Text>
          <View style={styles.mealRow}>
            {[
              { label: 'Breakfast', time: breakfast },
              { label: 'Lunch', time: lunch },
              { label: 'Dinner', time: dinner },
            ].map((m) => (
              <View key={m.label} style={styles.mealPill}>
                <Text style={styles.mealLabel}>{m.label}</Text>
                <Text style={styles.mealTime}>{m.time}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.note}>
          We only ask what's needed to time your reminders perfectly. We'll never ask for personal, financial, or identity details.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, shadows.button, !name.trim() && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!name.trim() || loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Setting up...' : 'Continue'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  backText: { fontSize: 28, color: colors.text },
  step: { fontSize: 14, color: colors.textSecondary },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4, marginBottom: 24 },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 20,
    marginBottom: 16, ...shadows.card as any,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.textSecondary, marginBottom: 8 },
  input: {
    fontSize: 17, color: colors.text, borderBottomWidth: 1,
    borderBottomColor: colors.border, paddingVertical: 8, marginBottom: 16,
  },
  ageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ageHint: { fontSize: 12, color: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepperBtn: {
    width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  stepperText: { fontSize: 18, color: colors.primary, fontWeight: '600' },
  ageValue: { fontSize: 20, fontWeight: '700', color: colors.text },
  timeRow: { flexDirection: 'row', gap: 24 },
  timeItem: { flex: 1 },
  timePill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.background, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
  },
  timeIcon: { fontSize: 16 },
  timeText: { fontSize: 15, fontWeight: '500', color: colors.text },
  mealRow: { flexDirection: 'row', gap: 12 },
  mealPill: {
    flex: 1, alignItems: 'center', backgroundColor: colors.background,
    borderRadius: 12, paddingVertical: 10, paddingHorizontal: 8,
  },
  mealLabel: { fontSize: 13, fontWeight: '500', color: colors.primary },
  mealTime: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  note: { fontSize: 13, color: colors.textMuted, lineHeight: 20, marginTop: 8, marginBottom: 24 },
  footer: { paddingHorizontal: 24, paddingBottom: 32 },
  button: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
});
