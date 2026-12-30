import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, FlatList, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';
import { setupNotifications } from '../notifications/scheduler';
import AnimatedAvatar from '../components/AnimatedAvatar';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getWeekDates() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - dayOfWeek + i);
    return { day: DAYS[d.getDay()], date: d.getDate(), isToday: d.toDateString() === today.toDateString() };
  });
}

const TYPE_ICONS: Record<string, string> = {
  tablet: '\ud83d\udc8a', injection: '\ud83d\udc89', capsule: '\ud83d\udfe1', syrup: '\ud83e\uddf4', inhaler: '\ud83e\udec1',
};

const SLOT_LABELS: Record<string, string> = {
  breakfast: 'Morning', lunch: 'Afternoon', dinner: 'Evening',
};

function buildDosesFromMedicines(medicines: any[]) {
  const doses: any[] = [];
  for (const med of medicines) {
    const schedules = med.schedules || [];
    if (schedules.length === 0) {
      doses.push({
        id: `${med.id}-default`,
        medicine: { name: med.name, dosage: med.dosage, type: med.type },
        schedule: { time: '08:00', meal_anchor: 'breakfast' },
        status: 'pending',
        insulin_units: med.type === 'injection' ? 12 : undefined,
      });
    } else {
      for (const sched of schedules) {
        doses.push({
          id: `${med.id}-${sched.id}`,
          medicine: { name: med.name, dosage: med.dosage, type: med.type },
          schedule: { time: sched.time, meal_anchor: sched.meal_anchor },
          status: 'pending',
          insulin_units: med.type === 'injection' ? 12 : undefined,
        });
      }
    }
  }
  return doses.sort((a, b) => (a.schedule.time || '').localeCompare(b.schedule.time || ''));
}

export default function HomeScreen({ navigation }: any) {
  const [userName, setUserName] = useState('');
  const [companionEmoji, setCompanionEmoji] = useState('\ud83d\udc69\u200d\ud83d\udcbc');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarName, setAvatarName] = useState('');
  const [doses, setDoses] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [streak, setStreak] = useState(0);
  const [refillAlerts, setRefillAlerts] = useState<any[]>([]);
  const [weeklySummary, setWeeklySummary] = useState<any>(null);
  const weekDates = getWeekDates();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const name = await AsyncStorage.getItem('userName');
        const emoji = await AsyncStorage.getItem('companionEmoji');
        const hasCustomAvatar = await AsyncStorage.getItem('hasCustomAvatar');
        const savedAvatarUri = await AsyncStorage.getItem('avatarUrl');
        const savedAvatarName = await AsyncStorage.getItem('avatarName');
        if (name) setUserName(name);
        if (emoji) setCompanionEmoji(emoji);
        if (hasCustomAvatar === 'true' && savedAvatarUri) {
          setAvatarUri(savedAvatarUri);
          setAvatarName(savedAvatarName || '');
        }
        try {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            let todayDoses: any[] = [];
            try {
              todayDoses = await api.getTodayDoses(userId);
            } catch {}
            if (todayDoses?.length) {
              setDoses(todayDoses);
            } else {
              const meds = await api.getMedicines(userId);
              if (meds?.length) {
                setDoses(buildDosesFromMedicines(meds));
              } else {
                setDoses([]);
              }
            }
            try {
              const user = await api.getUser(userId);
              if (user?.streak_current) setStreak(user.streak_current);
            } catch {}
            try {
              const refills = await api.getRefills(userId);
              setRefillAlerts((refills || []).filter((r: any) => r.low_stock || r.expired || r.expiring_soon));
            } catch {}
            try {
              const summary = await api.getWeeklySummary(userId);
              setWeeklySummary(summary);
            } catch {}
          }
        } catch {}
        setupNotifications().catch(() => {});
        setLoaded(true);
      })();
    }, [])
  );

  const handleDoseAction = async (doseId: string, action: 'taken' | 'skipped') => {
    setDoses(prev => prev.map(d => d.id === doseId ? { ...d, status: action } : d));
    try { await api.updateDoseStatus(doseId, { status: action }); } catch {}
  };

  const handleSnooze = (doseId: string) => {
    setDoses(prev => prev.map(d => d.id === doseId ? { ...d, status: 'snoozed' } : d));
    setTimeout(() => {
      setDoses(prev => prev.map(d => d.id === doseId && d.status === 'snoozed' ? { ...d, status: 'pending' } : d));
    }, 15 * 60 * 1000);
  };

  const pendingCount = doses.filter(d => d.status === 'pending').length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.greetingRow}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarPhoto} />
        ) : (
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarEmoji}>{companionEmoji}</Text>
          </View>
        )}
        <View style={styles.greetingBubble}>
          <Text style={styles.greetingText}>
            {avatarName ? `${avatarName} says: ` : ''}Good morning, {userName || 'there'}!{' '}
            <Text style={styles.greetingHighlight}>{doses.length > 0 ? `${doses.length} doses today.` : 'Let\u2019s set up your medicines!'}</Text>
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History')}>
          <Text style={styles.calendarIcon}>📅</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekStrip}>
        {weekDates.map((d, i) => (
          <View key={i} style={[styles.dayCell, d.isToday && styles.dayCellToday]}>
            <Text style={[styles.dayLabel, d.isToday && styles.dayLabelToday]}>{d.day}</Text>
            <Text style={[styles.dayDate, d.isToday && styles.dayDateToday]}>{d.date}</Text>
          </View>
        ))}
      </View>

      {streak > 0 && (
        <View style={styles.streakBanner}>
          <Text style={styles.streakEmoji}>{'\ud83d\udd25'}</Text>
          <Text style={styles.streakText}>{streak}-day streak! Keep it up!</Text>
        </View>
      )}

      {weeklySummary && weeklySummary.total > 0 && (
        <View style={styles.summaryBanner}>
          <Text style={styles.summaryEmoji}>{'\ud83d\udcca'}</Text>
          <Text style={styles.summaryText}>
            This week: {weeklySummary.adherence}% adherence {'\u00b7'} {weeklySummary.taken}/{weeklySummary.total} taken
          </Text>
        </View>
      )}

      {refillAlerts.length > 0 && (
        <View style={styles.refillBanner}>
          <Text style={styles.refillEmoji}>{'\u26a0\ufe0f'}</Text>
          <View style={{ flex: 1 }}>
            {refillAlerts.map((r, i) => (
              <Text key={i} style={styles.refillText}>
                {r.name}: {r.low_stock ? `Only ${r.stock_count} left` : r.expired ? 'Expired!' : 'Expiring soon'}
              </Text>
            ))}
          </View>
        </View>
      )}

      <ScrollView style={styles.doseList} contentContainerStyle={styles.doseListContent}>
        {loaded && doses.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{'\ud83c\udf1f'}</Text>
            <Text style={styles.emptyTitle}>No medicines added yet</Text>
            <Text style={styles.emptyDesc}>Add your medicines so I can remind you at the right time.</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={async () => {
                const userId = await AsyncStorage.getItem('userId');
                navigation.navigate('AddMedicine', { userId, isOnboarding: false });
              }}
            >
              <Text style={styles.emptyBtnText}>Add Medicine</Text>
            </TouchableOpacity>
          </View>
        )}
        {doses.map((dose) => (
          <View
            key={dose.id}
            style={[styles.doseCard, dose.status === 'missed' && styles.doseCardMissed]}
          >
            <View style={styles.doseLeft}>
              <Text style={styles.doseIcon}>{TYPE_ICONS[dose.medicine?.type] || '💊'}</Text>
            </View>
            <View style={styles.doseCenter}>
              <View style={styles.doseTimeRow}>
                <Text style={styles.doseSlot}>
                  {SLOT_LABELS[dose.schedule?.meal_anchor] || 'Custom'} {'\u00b7'} {formatTime(dose.schedule?.time)}
                </Text>
                {dose.status === 'missed' && (
                  <View style={styles.missedBadge}>
                    <Text style={styles.missedText}>Missed</Text>
                  </View>
                )}
              </View>
              <Text style={styles.doseName}>{dose.medicine?.name} {dose.medicine?.dosage}</Text>
              {dose.medicine?.type === 'injection' && (
                <View style={styles.insulinRow}>
                  <Text style={styles.insulinLabel}>Units taken:</Text>
                  <View style={styles.stepper}>
                    <Text style={styles.stepperVal}>{dose.insulin_units || 12}</Text>
                  </View>
                </View>
              )}
            </View>
            <View style={styles.doseActions}>
              {dose.status === 'snoozed' ? (
                <View style={[styles.takenDone, { backgroundColor: '#FFF3E0' }]}>
                  <Text style={{ fontSize: 14 }}>💤 15m</Text>
                </View>
              ) : dose.status === 'pending' || dose.status === 'missed' ? (
                <>
                  <TouchableOpacity
                    style={styles.snoozeBtn}
                    onPress={() => handleSnooze(dose.id)}
                  >
                    <Text style={styles.snoozeBtnText}>⏰</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.takenBtn}
                    onPress={() => handleDoseAction(dose.id, 'taken')}
                  >
                    <Text style={styles.takenBtnText}>✓</Text>
                  </TouchableOpacity>
                </>
              ) : dose.status === 'taken' ? (
                <View style={styles.takenDone}>
                  <Text style={styles.takenDoneText}>✓</Text>
                </View>
              ) : (
                <View style={styles.skippedDone}>
                  <Text style={styles.skippedDoneText}>—</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {avatarUri && (
        <AnimatedAvatar photoUri={avatarUri} />
      )}
    </SafeAreaView>
  );
}

function formatTime(time?: string) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, '0')} ${ampm}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  greetingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, gap: 10 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 22 },
  avatarPhoto: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.primary,
  },
  greetingBubble: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 16, paddingHorizontal: 14,
    paddingVertical: 10, ...shadows.card as any,
  },
  greetingText: { fontSize: 14, color: colors.text },
  greetingHighlight: { color: colors.primary, fontWeight: '600' },
  calendarIcon: { fontSize: 24 },

  weekStrip: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, gap: 8 },
  dayCell: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12 },
  dayCellToday: { backgroundColor: colors.primary },
  dayLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
  dayLabelToday: { color: colors.textOnPrimary },
  dayDate: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 2 },
  dayDateToday: { color: colors.textOnPrimary },

  streakBanner: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 12,
    backgroundColor: '#FFF3E0', borderRadius: 12, padding: 12, gap: 8,
  },
  streakEmoji: { fontSize: 20 },
  streakText: { fontSize: 14, fontWeight: '600', color: '#E65100' },
  summaryBanner: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 8,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: 12, gap: 8,
  },
  summaryEmoji: { fontSize: 20 },
  summaryText: { fontSize: 14, fontWeight: '600', color: '#2E7D32' },
  refillBanner: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginTop: 8,
    backgroundColor: '#FFEBEE', borderRadius: 12, padding: 12, gap: 8,
  },
  refillEmoji: { fontSize: 20 },
  refillText: { fontSize: 13, fontWeight: '500', color: '#C62828' },
  doseList: { flex: 1, marginTop: 16 },
  doseListContent: { paddingHorizontal: 20, paddingBottom: 24 },
  doseCard: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, padding: 16,
    marginBottom: 12, alignItems: 'center', ...shadows.card as any,
  },
  doseCardMissed: { borderLeftWidth: 3, borderLeftColor: colors.missed },
  doseLeft: { marginRight: 12 },
  doseIcon: { fontSize: 32 },
  doseCenter: { flex: 1 },
  doseTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  doseSlot: { fontSize: 12, color: colors.textSecondary },
  missedBadge: { backgroundColor: colors.dangerLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  missedText: { fontSize: 11, color: colors.danger, fontWeight: '600' },
  doseName: { fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 2 },
  insulinRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 },
  insulinLabel: { fontSize: 13, color: colors.textSecondary },
  stepper: {
    backgroundColor: colors.background, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4,
  },
  stepperVal: { fontSize: 15, fontWeight: '700', color: colors.text },
  doseActions: { flexDirection: 'row', gap: 8, marginLeft: 8 },
  snoozeBtn: {
    width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface,
  },
  snoozeBtnText: { fontSize: 16 },
  takenBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center',
  },
  takenBtnText: { fontSize: 18, color: '#fff', fontWeight: '700' },
  takenDone: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.successLight,
    alignItems: 'center', justifyContent: 'center',
  },
  takenDoneText: { fontSize: 18, color: colors.success, fontWeight: '700' },
  skippedDone: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.warningLight,
    alignItems: 'center', justifyContent: 'center',
  },
  skippedDoneText: { fontSize: 18, color: colors.warning, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  emptyDesc: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', marginBottom: 24, paddingHorizontal: 40 },
  emptyBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 40 },
  emptyBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
