import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Share } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const STATUS_COLORS: Record<string, string> = {
  taken: colors.success,
  missed: colors.danger,
  skipped: colors.warning,
};

export default function HistoryScreen({ navigation }: any) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const [doseHistory, setDoseHistory] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
            const data = await api.getDoseHistory(userId, monthStr);
            setDoseHistory(data || []);
          }
        } catch {}
      })();
    }, [year, month])
  );

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, () => null);

  const getDayStatus = (day: number): string | null => {
    const dayDoses = doseHistory.filter(d => new Date(d.scheduled_at).getDate() === day);
    if (dayDoses.length === 0) return null;
    if (dayDoses.some(d => d.status === 'missed')) return 'missed';
    if (dayDoses.some(d => d.status === 'skipped')) return 'skipped';
    if (dayDoses.every(d => d.status === 'taken')) return 'taken';
    return null;
  };

  const selectedDayDoses = doseHistory.filter(d => new Date(d.scheduled_at).getDate() === selectedDay);

  const takenCount = doseHistory.filter(d => d.status === 'taken').length;
  const totalCount = doseHistory.length;
  const adherence = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const adherenceMsg = adherence >= 90 ? 'Excellent consistency!' :
    adherence >= 70 ? 'Good job, keep it up!' :
    adherence >= 50 ? 'Room for improvement' : totalCount === 0 ? 'No data yet' : 'Let\u2019s work on this together';

  const handleExport = async () => {
    const userName = await AsyncStorage.getItem('userName') || 'Patient';
    const missedCount = doseHistory.filter(d => d.status === 'missed').length;
    const skippedCount = doseHistory.filter(d => d.status === 'skipped').length;

    let report = `CuraAI Medication Report\n========================\n`;
    report += `Patient: ${userName}\nPeriod: ${MONTHS[month]} ${year}\nGenerated: ${new Date().toLocaleDateString()}\n\n`;
    report += `SUMMARY\n-------\nTotal doses: ${totalCount}\nTaken: ${takenCount} (${adherence}%)\nMissed: ${missedCount}\nSkipped: ${skippedCount}\n\n`;
    report += `DAILY BREAKDOWN\n---------------\n`;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDoses = doseHistory.filter(dd => new Date(dd.scheduled_at).getDate() === d);
      if (dayDoses.length > 0) {
        report += `\n${MONTHS[month].slice(0, 3)} ${d}:\n`;
        for (const dose of dayDoses) {
          const time = new Date(dose.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          report += `  ${dose.med_name} ${dose.med_dosage} - ${dose.status.toUpperCase()} (${time})\n`;
        }
      }
    }

    try {
      await Share.share({ message: report, title: `CuraAI Report - ${MONTHS[month]} ${year}` });
    } catch {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>History & Reports</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth}><Text style={styles.navArrow}>{'\u2039'}</Text></TouchableOpacity>
          <Text style={styles.monthLabel}>{MONTHS[month]} {year}</Text>
          <TouchableOpacity onPress={nextMonth}><Text style={styles.navArrow}>{'\u203a'}</Text></TouchableOpacity>
        </View>

        <View style={[styles.calendarCard, shadows.card]}>
          <View style={styles.dayHeaderRow}>
            {DAY_HEADERS.map((d, i) => (
              <View key={i} style={styles.dayHeaderCell}>
                <Text style={styles.dayHeaderText}>{d}</Text>
              </View>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {blanks.map((_, i) => <View key={`b${i}`} style={styles.dayCell} />)}
            {days.map(d => {
              const status = getDayStatus(d);
              const isToday = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
              return (
                <TouchableOpacity key={d} style={styles.dayCell} onPress={() => setSelectedDay(d)}>
                  <View style={[styles.dayInner, isToday && styles.dayToday, selectedDay === d && styles.daySelected]}>
                    <Text style={[styles.dayText, isToday && styles.dayTextToday, selectedDay === d && styles.dayTextSelected]}>{d}</Text>
                  </View>
                  {status && <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[status] }]} />}
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.success }]} /><Text style={styles.legendText}>Taken</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.danger }]} /><Text style={styles.legendText}>Missed</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.warning }]} /><Text style={styles.legendText}>Skipped</Text></View>
          </View>
        </View>

        <View style={[styles.dayDetail, shadows.card]}>
          <Text style={styles.dayDetailTitle}>
            {DAY_HEADERS[new Date(year, month, selectedDay).getDay()]}, {MONTHS[month].slice(0, 3)} {selectedDay}
          </Text>
          {selectedDayDoses.length === 0 ? (
            <Text style={styles.noDoses}>No doses recorded for this day</Text>
          ) : selectedDayDoses.map((dose, i) => {
            const time = new Date(dose.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const col = dose.status === 'taken' ? colors.success : dose.status === 'missed' ? colors.danger : colors.warning;
            const label = dose.status === 'taken' ? `Taken at ${time}` : dose.status === 'missed' ? `Missed (${time})` : `Skipped${dose.skip_reason ? ' \u00b7 ' + dose.skip_reason : ''}`;
            return (
              <View key={i} style={styles.detailRow}>
                <Text style={styles.detailMed}>{dose.med_name} {dose.med_dosage}</Text>
                <Text style={[styles.detailStatus, { color: col }]}>{label}</Text>
              </View>
            );
          })}
        </View>

        <View style={[styles.adherenceCard, shadows.card]}>
          <View style={[styles.adherenceCircle, { borderColor: adherence >= 70 ? colors.success : adherence >= 50 ? colors.warning : colors.danger }]}>
            <Text style={[styles.adherencePct, { color: adherence >= 70 ? colors.success : adherence >= 50 ? colors.warning : colors.danger }]}>{adherence}%</Text>
          </View>
          <View style={styles.adherenceInfo}>
            <Text style={styles.adherenceTitle}>Adherence: {adherence}%</Text>
            <Text style={styles.adherenceDesc}>{adherenceMsg}</Text>
            <Text style={styles.adherenceStats}>
              {takenCount} taken {'\u00b7'} {doseHistory.filter(d => d.status === 'missed').length} missed {'\u00b7'} {doseHistory.filter(d => d.status === 'skipped').length} skipped
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.downloadBtn} onPress={handleExport}>
          <Text style={styles.downloadIcon}>{'\ud83d\udcc4'}</Text>
          <Text style={styles.downloadText}>Export Report for Doctor</Text>
        </TouchableOpacity>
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
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  monthNav: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12,
    marginBottom: 16,
  },
  navArrow: { fontSize: 28, color: colors.primary },
  monthLabel: { fontSize: 17, fontWeight: '600', color: colors.text },
  calendarCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, marginBottom: 16 },
  dayHeaderRow: { flexDirection: 'row' },
  dayHeaderCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  dayHeaderText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  dayInner: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dayToday: { backgroundColor: colors.primaryLight },
  daySelected: { backgroundColor: colors.primary },
  dayText: { fontSize: 14, color: colors.text },
  dayTextToday: { color: colors.primary, fontWeight: '700' },
  dayTextSelected: { color: '#fff', fontWeight: '700' },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, color: colors.textSecondary },
  dayDetail: { backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16 },
  dayDetailTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 12 },
  noDoses: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  detailMed: { fontSize: 15, color: colors.text },
  detailStatus: { fontSize: 13, fontWeight: '500' },
  adherenceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16,
  },
  adherenceCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  adherencePct: { fontSize: 16, fontWeight: '700' },
  adherenceInfo: { flex: 1 },
  adherenceTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  adherenceDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  adherenceStats: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  downloadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 14,
  },
  downloadIcon: { fontSize: 18 },
  downloadText: { fontSize: 15, color: '#fff', fontWeight: '600' },
});
