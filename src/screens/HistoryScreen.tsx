import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { colors, shadows } from '../theme/colors';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const DEMO_STATUSES: Record<number, 'taken' | 'missed' | 'skipped'> = {
  1: 'taken', 2: 'taken', 3: 'taken', 4: 'skipped', 5: 'taken',
  6: 'taken', 7: 'taken', 8: 'taken', 9: 'taken', 10: 'missed',
  11: 'taken', 12: 'taken', 13: 'taken', 14: 'taken', 15: 'taken',
  16: 'taken', 17: 'taken', 18: 'taken', 19: 'taken', 20: 'taken',
  21: 'taken', 22: 'taken', 23: 'taken', 24: 'taken', 25: 'taken',
  26: 'taken', 27: 'taken', 28: 'taken',
};

const STATUS_COLORS = {
  taken: colors.success,
  missed: colors.danger,
  skipped: colors.warning,
};

export default function HistoryScreen({ navigation }: any) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, () => null);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const takenCount = Object.values(DEMO_STATUSES).filter(s => s === 'taken').length;
  const totalCount = Object.keys(DEMO_STATUSES).length;
  const adherence = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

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
              const status = DEMO_STATUSES[d];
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
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.textMuted }]} /><Text style={styles.legendText}>None</Text></View>
          </View>
        </View>

        <View style={[styles.dayDetail, shadows.card]}>
          <Text style={styles.dayDetailTitle}>
            {DAY_HEADERS[new Date(year, month, selectedDay).getDay()]}, {MONTHS[month].slice(0, 3)} {selectedDay}
          </Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailMed}>Metformin 500mg</Text>
            <Text style={[styles.detailStatus, { color: colors.success }]}>Taken at 8:04 AM</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailMed}>Insulin Glargine</Text>
            <Text style={[styles.detailStatus, { color: colors.danger }]}>Missed (8:30 AM)</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailMed}>Vitamin D3 2000 IU</Text>
            <Text style={[styles.detailStatus, { color: colors.warning }]}>Skipped {'\u00b7'} Travelling</Text>
          </View>
        </View>

        <View style={[styles.adherenceCard, shadows.card]}>
          <View style={styles.adherenceCircle}>
            <Text style={styles.adherencePct}>{adherence}%</Text>
          </View>
          <View style={styles.adherenceInfo}>
            <Text style={styles.adherenceTitle}>Adherence this month: {adherence}%</Text>
            <Text style={styles.adherenceDesc}>Great consistency this {MONTHS[month]}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.downloadBtn}>
          <Text style={styles.downloadIcon}>{'\ud83d\udcc4'}</Text>
          <Text style={styles.downloadText}>Download Report</Text>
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
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  detailMed: { fontSize: 15, color: colors.text },
  detailStatus: { fontSize: 13, fontWeight: '500' },
  adherenceCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16,
  },
  adherenceCircle: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 3, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  adherencePct: { fontSize: 16, fontWeight: '700', color: colors.primary },
  adherenceInfo: { flex: 1 },
  adherenceTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  adherenceDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  downloadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 14,
  },
  downloadIcon: { fontSize: 18 },
  downloadText: { fontSize: 15, color: colors.text, fontWeight: '500' },
});
