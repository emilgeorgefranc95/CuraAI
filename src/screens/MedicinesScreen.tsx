import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const TYPE_BADGES: Record<string, { label: string; bg: string; text: string }> = {
  tablet: { label: 'Tablet', bg: '#E8E0F0', text: '#5B2D8E' },
  injection: { label: 'Injection', bg: '#FFE0E0', text: '#D32F2F' },
  capsule: { label: 'Capsule', bg: '#E0F2E9', text: '#2E7D32' },
  syrup: { label: 'Syrup', bg: '#FFF3E0', text: '#E65100' },
  inhaler: { label: 'Inhaler', bg: '#E3F2FD', text: '#1565C0' },
};

export default function MedicinesScreen({ navigation }: any) {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            const data = await api.getMedicines(userId);
            setMedicines(data || []);
          }
        } catch {}
        setLoaded(true);
      })();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Medicines</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => navigation.navigate('PrescriptionScan')}
          >
            <Text style={styles.scanBtnText}>{'\ud83d\udcf7'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={async () => {
              const userId = await AsyncStorage.getItem('userId');
              navigation.navigate('AddMedicine', { userId, isOnboarding: false });
            }}
          >
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {loaded && medicines.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{'\ud83d\udccb'}</Text>
            <Text style={styles.emptyTitle}>No medicines yet</Text>
            <Text style={styles.emptyDesc}>Tap the + button above to add your first medicine.</Text>
            <TouchableOpacity
              style={[styles.emptyBtn, shadows.button]}
              onPress={async () => {
                const userId = await AsyncStorage.getItem('userId');
                navigation.navigate('AddMedicine', { userId, isOnboarding: false });
              }}
            >
              <Text style={styles.emptyBtnText}>Add Medicine</Text>
            </TouchableOpacity>
          </View>
        )}
        {medicines.map((med) => {
          const badge = TYPE_BADGES[med.type] || TYPE_BADGES.tablet;
          const stockPct = med.stock_total ? Math.round((med.stock_count / med.stock_total) * 100) : null;
          const stockColor = stockPct !== null && stockPct <= 15 ? colors.danger : stockPct !== null && stockPct <= 30 ? colors.warning : colors.success;
          const stockLabel = stockPct !== null && stockPct <= 15 ? 'Critical' : stockPct !== null && stockPct <= 30 ? 'Refill soon' : '';

          return (
            <TouchableOpacity
              key={med.id}
              style={[styles.card, shadows.card]}
              onPress={() => navigation.navigate('MedicineDetail', { medicine: med })}
            >
              <View style={styles.cardIcon}>
                <Text style={styles.cardEmoji}>{med.type === 'injection' ? '💉' : med.type === 'capsule' ? '🟡' : '💊'}</Text>
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardName}>{med.name} {'\u00b7'} {med.dosage}</Text>
                  <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.typeBadgeText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>
                <Text style={styles.cardSchedule}>{med.scheduleText || `${med.frequency_type}`}</Text>
                {stockPct !== null && (
                  <View style={styles.stockRow}>
                    <Text style={[styles.stockText, { color: stockColor }]}>
                      {med.stock_count} {med.type === 'injection' ? 'doses' : 'tablets'} left
                      {stockLabel ? ` \u2014 ${stockLabel}` : ''}
                    </Text>
                    <Text style={[styles.stockPct, { color: stockColor }]}>{stockPct}%</Text>
                  </View>
                )}
                {stockPct !== null && (
                  <View style={styles.stockBar}>
                    <View style={[styles.stockBarFill, { width: `${stockPct}%`, backgroundColor: stockColor }]} />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  addBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  addBtnText: { fontSize: 24, color: '#fff', fontWeight: '300', marginTop: -2 },
  scanBtn: {
    width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight,
  },
  scanBtnText: { fontSize: 20 },
  list: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },
  card: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16,
    padding: 16, marginBottom: 12,
  },
  cardIcon: { marginRight: 12, justifyContent: 'center' },
  cardEmoji: { fontSize: 36 },
  cardBody: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { fontSize: 16, fontWeight: '600', color: colors.text, flex: 1 },
  typeBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, marginLeft: 8 },
  typeBadgeText: { fontSize: 12, fontWeight: '600' },
  cardSchedule: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  stockText: { fontSize: 12, fontWeight: '500' },
  stockPct: { fontSize: 12, fontWeight: '600' },
  stockBar: { height: 4, backgroundColor: colors.borderLight, borderRadius: 2, marginTop: 4 },
  stockBarFill: { height: 4, borderRadius: 2 },
  emptyState: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  emptyDesc: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', marginBottom: 24, paddingHorizontal: 40 },
  emptyBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 40 },
  emptyBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
