import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const TYPE_BADGES: Record<string, { label: string; bg: string; text: string }> = {
  tablet: { label: 'Tablet', bg: '#E8E0F0', text: '#5B2D8E' },
  injection: { label: 'Injection', bg: '#FFE0E0', text: '#D32F2F' },
  capsule: { label: 'Capsule', bg: '#E0F2E9', text: '#2E7D32' },
  syrup: { label: 'Syrup', bg: '#FFF3E0', text: '#E65100' },
  inhaler: { label: 'Inhaler', bg: '#E3F2FD', text: '#1565C0' },
};

function formatTime(time?: string) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h > 12 ? h - 12 : h || 12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export default function MedicineDetailScreen({ navigation, route }: any) {
  const passedMed = route.params?.medicine;
  const [med, setMed] = useState(passedMed || { name: 'Loading...', dosage: '', type: 'tablet' });
  const [showStockModal, setShowStockModal] = useState(false);
  const [newStock, setNewStock] = useState('');

  useEffect(() => {
    if (passedMed?.id) {
      api.getMedicine(passedMed.id).then(setMed).catch(() => {});
    }
  }, [passedMed?.id]);

  const badge = TYPE_BADGES[med.type] || TYPE_BADGES.tablet;
  const stockPct = med.stock_total ? Math.round(((med.stock_count || 0) / med.stock_total) * 100) : null;

  const handleUpdateStock = async () => {
    const count = parseInt(newStock, 10);
    if (isNaN(count) || count < 0) return;
    try {
      const updated = await api.updateMedicine(med.id, { stock_count: count });
      setMed({ ...med, ...updated });
    } catch {}
    setShowStockModal(false);
    setNewStock('');
  };

  const handleDelete = () => {
    Alert.alert('Delete Medicine', `Are you sure you want to delete ${med.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try { await api.deleteMedicine(med.id); } catch {}
          navigation.goBack();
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
        <TouchableOpacity>
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}>
            <Text style={styles.heroEmoji}>{med.type === 'injection' ? '\ud83d\udc89' : '\ud83d\udc8a'}</Text>
          </View>
          <Text style={styles.heroName}>{med.name}</Text>
          <View style={styles.heroRow}>
            <Text style={styles.heroDosage}>{med.dosage}</Text>
            <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
              <Text style={[styles.typeBadgeText, { color: badge.text }]}>{badge.label}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>\u23f0</Text>
            <Text style={styles.cardTitle}>Schedule</Text>
          </View>
          {(med.schedules || []).map((s: any, i: number) => (
            <View key={i} style={styles.scheduleRow}>
              <Text style={styles.scheduleTime}>{formatTime(s.time)}</Text>
              <Text style={styles.scheduleMeal}>
                {s.meal_anchor ? `With ${s.meal_anchor}` : 'Custom time'}
              </Text>
            </View>
          ))}
          {(!med.schedules || med.schedules.length === 0) && (
            <Text style={styles.scheduleMeal}>No schedule set</Text>
          )}
        </View>

        {stockPct !== null && (
          <View style={[styles.card, shadows.card]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>\ud83d\udce6</Text>
              <Text style={styles.cardTitle}>Refill tracker</Text>
            </View>
            <View style={styles.refillRow}>
              <View style={styles.refillCircle}>
                <Text style={styles.refillCount}>{med.stock_count}</Text>
              </View>
              <View style={styles.refillInfo}>
                <Text style={styles.refillText}>{med.stock_count} tablets left</Text>
                <Text style={styles.refillExpiry}>Exp {med.expiry_date || 'N/A'}</Text>
              </View>
              <TouchableOpacity style={styles.updateStockBtn} onPress={() => { setNewStock(String(med.stock_count || 0)); setShowStockModal(true); }}>
                <Text style={styles.updateStockText}>Update stock</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {med.doctor_name && (
          <View style={[styles.card, shadows.card]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>\ud83e\uddd1\u200d\u2695\ufe0f</Text>
              <Text style={styles.cardTitle}>Prescribing doctor</Text>
            </View>
            <Text style={styles.doctorName}>{med.doctor_name}</Text>
            {med.doctor_phone && <Text style={styles.doctorPhone}>{med.doctor_phone}</Text>}
          </View>
        )}

        {med.notes && (
          <View style={[styles.card, shadows.card]}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notesText}>{med.notes}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteText}>Delete Medicine</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showStockModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Update Stock</Text>
            <Text style={styles.modalLabel}>How many {med.type === 'injection' ? 'units' : 'tablets'} do you have?</Text>
            <TextInput
              style={styles.modalInput}
              value={newStock}
              onChangeText={setNewStock}
              keyboardType="numeric"
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowStockModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleUpdateStock}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12,
  },
  backText: { fontSize: 28, color: colors.text },
  editLink: { fontSize: 16, color: colors.primary, fontWeight: '600' },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  heroSection: { alignItems: 'center', paddingVertical: 24 },
  heroIcon: {
    width: 100, height: 100, borderRadius: 24, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center', ...shadows.card as any, marginBottom: 16,
  },
  heroEmoji: { fontSize: 48 },
  heroName: { fontSize: 24, fontWeight: '700', color: colors.text },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  heroDosage: { fontSize: 16, color: colors.textSecondary },
  typeBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  typeBadgeText: { fontSize: 12, fontWeight: '600' },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 20, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardIcon: { fontSize: 18 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  scheduleRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  scheduleTime: { fontSize: 15, fontWeight: '500', color: colors.text },
  scheduleMeal: { fontSize: 14, color: colors.textSecondary },
  refillRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  refillCircle: {
    width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: colors.warning,
    alignItems: 'center', justifyContent: 'center',
  },
  refillCount: { fontSize: 18, fontWeight: '700', color: colors.text },
  refillInfo: { flex: 1 },
  refillText: { fontSize: 14, color: colors.text },
  refillExpiry: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  updateStockBtn: { borderRadius: 12, borderWidth: 1, borderColor: colors.secondary, paddingHorizontal: 14, paddingVertical: 8 },
  updateStockText: { fontSize: 13, color: colors.secondary, fontWeight: '600' },
  doctorName: { fontSize: 15, fontWeight: '500', color: colors.text },
  doctorPhone: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  notesText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 8 },
  deleteBtn: { alignItems: 'center', marginTop: 8 },
  deleteText: { fontSize: 15, color: colors.danger, fontWeight: '600' },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center',
  },
  modalCard: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 24, width: '85%',
    ...shadows.card as any,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  modalLabel: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  modalInput: {
    fontSize: 24, fontWeight: '700', color: colors.text, textAlign: 'center',
    borderBottomWidth: 2, borderBottomColor: colors.primary, paddingVertical: 12, marginBottom: 24,
  },
  modalBtns: { flexDirection: 'row', gap: 12 },
  modalCancel: {
    flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 1,
    borderColor: colors.border, alignItems: 'center',
  },
  modalCancelText: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
  modalSave: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: colors.primary, alignItems: 'center',
  },
  modalSaveText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
