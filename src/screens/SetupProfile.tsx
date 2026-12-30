import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Modal, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ['00', '15', '30', '45'];

function parse12h(timeStr: string): { hour: number; minute: string; period: string } {
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return { hour: 7, minute: '00', period: 'AM' };
  return { hour: parseInt(match[1]), minute: match[2], period: match[3].toUpperCase() };
}

function to24h(timeStr: string): string {
  const { hour, minute, period } = parse12h(timeStr);
  let h = hour;
  if (period === 'AM' && h === 12) h = 0;
  if (period === 'PM' && h !== 12) h += 12;
  return `${h.toString().padStart(2, '0')}:${minute}`;
}

function TimePickerModal({ visible, value, label, icon, onSelect, onClose }: {
  visible: boolean; value: string; label: string; icon: string;
  onSelect: (val: string) => void; onClose: () => void;
}) {
  const [selHour, setSelHour] = useState(7);
  const [selMinute, setSelMinute] = useState('00');
  const [selPeriod, setSelPeriod] = useState('AM');

  useEffect(() => {
    if (visible) {
      const parsed = parse12h(value);
      setSelHour(parsed.hour);
      setSelMinute(parsed.minute);
      setSelPeriod(parsed.period);
    }
  }, [visible, value]);

  const handleDone = () => {
    onSelect(`${selHour}:${selMinute} ${selPeriod}`);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={mpStyles.overlay}>
        <View style={mpStyles.sheet}>
          <View style={mpStyles.header}>
            <Text style={mpStyles.headerIcon}>{icon}</Text>
            <Text style={mpStyles.headerTitle}>{label}</Text>
          </View>

          <Text style={mpStyles.preview}>{selHour}:{selMinute} {selPeriod}</Text>

          <Text style={mpStyles.sectionLabel}>Hour</Text>
          <View style={mpStyles.grid}>
            {HOURS.map(h => (
              <TouchableOpacity
                key={h}
                style={[mpStyles.chip, selHour === h && mpStyles.chipActive]}
                onPress={() => setSelHour(h)}
              >
                <Text style={[mpStyles.chipText, selHour === h && mpStyles.chipTextActive]}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={mpStyles.sectionLabel}>Minute</Text>
          <View style={mpStyles.grid}>
            {MINUTES.map(m => (
              <TouchableOpacity
                key={m}
                style={[mpStyles.chip, selMinute === m && mpStyles.chipActive]}
                onPress={() => setSelMinute(m)}
              >
                <Text style={[mpStyles.chipText, selMinute === m && mpStyles.chipTextActive]}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={mpStyles.periodRow}>
            {['AM', 'PM'].map(p => (
              <TouchableOpacity
                key={p}
                style={[mpStyles.periodBtn, selPeriod === p && mpStyles.periodBtnActive]}
                onPress={() => setSelPeriod(p)}
              >
                <Text style={[mpStyles.periodText, selPeriod === p && mpStyles.periodTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={mpStyles.actions}>
            <TouchableOpacity style={mpStyles.cancelBtn} onPress={onClose}>
              <Text style={mpStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={mpStyles.doneBtn} onPress={handleDone}>
              <Text style={mpStyles.doneText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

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
  const [pickerConfig, setPickerConfig] = useState<{
    visible: boolean; value: string; label: string; icon: string;
    onSelect: (val: string) => void;
  }>({ visible: false, value: '', label: '', icon: '', onSelect: () => {} });

  const openPicker = (label: string, icon: string, value: string, onSelect: (val: string) => void) => {
    setPickerConfig({ visible: true, value, label, icon, onSelect });
  };

  const handleContinue = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const user = await api.createUser({
        name: name.trim(),
        age,
        wake_time: to24h(wakeTime),
        bed_time: to24h(bedTime),
        breakfast_time: to24h(breakfast),
        lunch_time: to24h(lunch),
        dinner_time: to24h(dinner),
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
          <Text style={styles.cardTitle}>Daily schedule</Text>
          <Text style={styles.cardHint}>Tap any time to change it</Text>
          <View style={styles.timeRow}>
            <TouchableOpacity
              style={styles.timeItem}
              onPress={() => openPicker('Wake-up time', '☀️', wakeTime, setWakeTime)}
            >
              <Text style={styles.label}>Wake-up time</Text>
              <View style={styles.timePill}>
                <Text style={styles.timeIcon}>☀️</Text>
                <Text style={styles.timeText}>{wakeTime}</Text>
                <Text style={styles.editIcon}>✎</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.timeItem}
              onPress={() => openPicker('Bedtime', '🌙', bedTime, setBedTime)}
            >
              <Text style={styles.label}>Bedtime</Text>
              <View style={styles.timePill}>
                <Text style={styles.timeIcon}>🌙</Text>
                <Text style={styles.timeText}>{bedTime}</Text>
                <Text style={styles.editIcon}>✎</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Meal times</Text>
          <Text style={styles.cardHint}>Your reminders adjust around your meals</Text>
          <View style={styles.mealRow}>
            <TouchableOpacity
              style={styles.mealPill}
              onPress={() => openPicker('Breakfast', '🌅', breakfast, setBreakfast)}
            >
              <Text style={styles.mealEmoji}>🌅</Text>
              <Text style={styles.mealLabel}>Breakfast</Text>
              <Text style={styles.mealTime}>{breakfast}</Text>
              <Text style={styles.mealEdit}>✎</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mealPill}
              onPress={() => openPicker('Lunch', '☀️', lunch, setLunch)}
            >
              <Text style={styles.mealEmoji}>☀️</Text>
              <Text style={styles.mealLabel}>Lunch</Text>
              <Text style={styles.mealTime}>{lunch}</Text>
              <Text style={styles.mealEdit}>✎</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mealPill}
              onPress={() => openPicker('Dinner', '🌆', dinner, setDinner)}
            >
              <Text style={styles.mealEmoji}>🌆</Text>
              <Text style={styles.mealLabel}>Dinner</Text>
              <Text style={styles.mealTime}>{dinner}</Text>
              <Text style={styles.mealEdit}>✎</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.recommendCard}>
          <Text style={styles.recommendIcon}>💡</Text>
          <Text style={styles.recommendText}>
            These are suggested defaults. Tap any time above to adjust to your actual schedule — everyone's rhythm is different!
          </Text>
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

      <TimePickerModal
        visible={pickerConfig.visible}
        value={pickerConfig.value}
        label={pickerConfig.label}
        icon={pickerConfig.icon}
        onSelect={pickerConfig.onSelect}
        onClose={() => setPickerConfig(c => ({ ...c, visible: false }))}
      />
    </SafeAreaView>
  );
}

const mpStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  headerIcon: { fontSize: 24 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  preview: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
    marginBottom: 20,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  doneBtn: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  doneText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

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
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 2 },
  cardHint: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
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
  timeRow: { flexDirection: 'row', gap: 16 },
  timeItem: { flex: 1 },
  timePill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.background, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  timeIcon: { fontSize: 16 },
  timeText: { fontSize: 15, fontWeight: '500', color: colors.text, flex: 1 },
  editIcon: { fontSize: 14, color: colors.primary },
  mealRow: { flexDirection: 'row', gap: 10 },
  mealPill: {
    flex: 1, alignItems: 'center', backgroundColor: colors.background,
    borderRadius: 12, paddingVertical: 12, paddingHorizontal: 8,
    borderWidth: 1, borderColor: colors.border,
  },
  mealEmoji: { fontSize: 20, marginBottom: 4 },
  mealLabel: { fontSize: 13, fontWeight: '600', color: colors.primary },
  mealTime: { fontSize: 13, color: colors.text, fontWeight: '500', marginTop: 2 },
  mealEdit: { fontSize: 12, color: colors.primary, marginTop: 4 },
  recommendCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 8,
  },
  recommendIcon: { fontSize: 18, marginTop: 1 },
  recommendText: { flex: 1, fontSize: 13, color: '#7B6B2E', lineHeight: 19 },
  note: { fontSize: 13, color: colors.textMuted, lineHeight: 20, marginTop: 8, marginBottom: 24 },
  footer: { paddingHorizontal: 24, paddingBottom: 32 },
  button: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
});
