import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Image, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function PrescriptionScanScreen({ navigation }: any) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos to scan prescriptions.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setResults(null);
      setSelected(new Set());
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access to scan prescriptions.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setResults(null);
      setSelected(new Set());
    }
  };

  const scanPrescription = async () => {
    if (!imageUri) return;
    setScanning(true);
    try {
      let base64: string;
      if (imageUri.startsWith('data:')) {
        base64 = imageUri;
      } else {
        const fileData = await FileSystem.readAsStringAsync(imageUri, { encoding: FileSystem.EncodingType.Base64 });
        base64 = `data:image/jpeg;base64,${fileData}`;
      }

      const data = await api.scanPrescription(base64);
      if (data.medicines && data.medicines.length > 0) {
        setResults(data.medicines);
        setSelected(new Set(data.medicines.map((_: any, i: number) => i)));
      } else {
        Alert.alert('No medicines found', 'Could not extract medicine details from this image. Try a clearer photo of the prescription label.');
      }
    } catch (err) {
      Alert.alert('Scan failed', 'Could not process the image. Please try again.');
    }
    setScanning(false);
  };

  const toggleSelect = (i: number) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const addSelected = async () => {
    if (!results) return;
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) return;

    let added = 0;
    for (const i of selected) {
      const med = results[i];
      try {
        await api.createMedicine(userId, {
          name: med.name,
          type: med.type || 'tablet',
          dosage: med.dosage || '',
          frequency_type: med.frequency_type || 'daily',
          notes: med.notes || '',
          schedules: [{ time: '08:00', meal_anchor: 'breakfast' }],
        });
        added++;
      } catch {}
    }

    Alert.alert('Added!', `${added} medicine${added !== 1 ? 's' : ''} added to your list.`);
    navigation.goBack();
  };

  const TYPE_ICONS: Record<string, string> = {
    tablet: '\ud83d\udc8a', injection: '\ud83d\udc89', capsule: '\ud83d\udfe1', syrup: '\ud83e\uddf4', inhaler: '\ud83e\udec1',
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan Prescription</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {!imageUri && (
          <View style={styles.promptCard}>
            <Text style={styles.promptEmoji}>{'\ud83d\udcf7'}</Text>
            <Text style={styles.promptTitle}>Snap your prescription</Text>
            <Text style={styles.promptDesc}>
              Take a photo of your prescription label or medicine packaging. CuraAI will extract the medicine details automatically.
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.captureBtn, shadows.button]} onPress={takePhoto}>
                <Text style={styles.captureBtnText}>{'\ud83d\udcf8'} Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.galleryBtn} onPress={pickImage}>
                <Text style={styles.galleryBtnText}>{'\ud83d\uddbc\ufe0f'} Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {imageUri && !results && (
          <View style={styles.previewCard}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />
            <View style={styles.previewActions}>
              <TouchableOpacity style={styles.retakeBtn} onPress={() => { setImageUri(null); setResults(null); }}>
                <Text style={styles.retakeBtnText}>Retake</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.scanBtn, shadows.button]} onPress={scanPrescription} disabled={scanning}>
                {scanning ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.scanBtnText}>Scan & Extract</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {results && (
          <View>
            <Text style={styles.resultsTitle}>Found {results.length} medicine{results.length !== 1 ? 's' : ''}</Text>
            <Text style={styles.resultsDesc}>Select which medicines to add to your list:</Text>

            {results.map((med, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.resultCard, selected.has(i) && styles.resultCardSelected]}
                onPress={() => toggleSelect(i)}
              >
                <View style={styles.resultCheck}>
                  <Text style={{ fontSize: 18 }}>{selected.has(i) ? '\u2611\ufe0f' : '\u2b1c'}</Text>
                </View>
                <View style={styles.resultIcon}>
                  <Text style={{ fontSize: 28 }}>{TYPE_ICONS[med.type] || '\ud83d\udc8a'}</Text>
                </View>
                <View style={styles.resultBody}>
                  <Text style={styles.resultName}>{med.name}</Text>
                  <Text style={styles.resultDosage}>{med.dosage} {'\u00b7'} {med.type} {'\u00b7'} {med.frequency_type}</Text>
                  {med.notes && <Text style={styles.resultNotes}>{med.notes}</Text>}
                </View>
              </TouchableOpacity>
            ))}

            <View style={styles.resultActions}>
              <TouchableOpacity style={styles.rescanBtn} onPress={() => { setImageUri(null); setResults(null); }}>
                <Text style={styles.rescanBtnText}>Scan Another</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addBtn, shadows.button, selected.size === 0 && { opacity: 0.5 }]}
                onPress={addSelected}
                disabled={selected.size === 0}
              >
                <Text style={styles.addBtnText}>Add {selected.size} Medicine{selected.size !== 1 ? 's' : ''}</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  promptCard: { alignItems: 'center', paddingTop: 60 },
  promptEmoji: { fontSize: 64, marginBottom: 16 },
  promptTitle: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 8 },
  promptDesc: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 20, marginBottom: 32 },
  btnRow: { flexDirection: 'row', gap: 12 },
  captureBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 28 },
  captureBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  galleryBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 28 },
  galleryBtnText: { color: colors.text, fontSize: 16, fontWeight: '500' },
  previewCard: { alignItems: 'center', marginTop: 16 },
  previewImage: { width: '100%', height: 300, borderRadius: 16, backgroundColor: colors.surface },
  previewActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  retakeBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 28 },
  retakeBtnText: { color: colors.text, fontSize: 16, fontWeight: '500' },
  scanBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 28 },
  scanBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultsTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 16 },
  resultsDesc: { fontSize: 14, color: colors.textSecondary, marginTop: 4, marginBottom: 16 },
  resultCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 2, borderColor: 'transparent',
    ...shadows.card as any,
  },
  resultCardSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  resultCheck: { marginRight: 10 },
  resultIcon: { marginRight: 12 },
  resultBody: { flex: 1 },
  resultName: { fontSize: 16, fontWeight: '600', color: colors.text },
  resultDosage: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  resultNotes: { fontSize: 12, color: colors.primary, marginTop: 4, fontStyle: 'italic' },
  resultActions: { flexDirection: 'row', gap: 12, marginTop: 20, justifyContent: 'center' },
  rescanBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 24 },
  rescanBtnText: { color: colors.text, fontSize: 15, fontWeight: '500' },
  addBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 24 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
