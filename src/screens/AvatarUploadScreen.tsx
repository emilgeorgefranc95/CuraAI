import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function AvatarUploadScreen({ navigation }: any) {
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      try {
        const user = await api.getUser(userId);
        if (user.avatar_url) setAvatarUri(user.avatar_url);
      } catch {}
    })();
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library to upload an avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setAvatarUri(asset.uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access to take a photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!avatarUri) return;
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      await api.updateUser(userId, { avatar_url: avatarUri });
      await AsyncStorage.setItem('avatarUrl', avatarUri);
      Alert.alert('Saved', 'Your avatar has been updated!');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save avatar.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      await api.updateUser(userId, { avatar_url: null });
      await AsyncStorage.removeItem('avatarUrl');
      setAvatarUri(null);
    } catch {} finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reminder Avatar</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>
          Upload a photo of your loved one. Their avatar will appear as your gentle medicine reminder.
        </Text>

        <View style={styles.avatarArea}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.placeholderIcon}>{'📸'}</Text>
              <Text style={styles.placeholderText}>No avatar yet</Text>
            </View>
          )}
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity style={[styles.optionBtn, shadows.card as any]} onPress={pickImage}>
            <Text style={styles.optionIcon}>{'🖼️'}</Text>
            <Text style={styles.optionText}>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.optionBtn, shadows.card as any]} onPress={takePhoto}>
            <Text style={styles.optionIcon}>{'📷'}</Text>
            <Text style={styles.optionText}>Take a Photo</Text>
          </TouchableOpacity>
        </View>

        {avatarUri && (
          <TouchableOpacity style={styles.removeBtn} onPress={handleRemove}>
            <Text style={styles.removeText}>Remove Avatar</Text>
          </TouchableOpacity>
        )}
      </View>

      {avatarUri && (
        <View style={styles.footer}>
          <TouchableOpacity style={[styles.saveButton, shadows.button]} onPress={handleSave} disabled={loading}>
            <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save Avatar'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  backText: { fontSize: 28, color: colors.text },
  headerTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 16 },
  subtitle: { fontSize: 15, color: colors.textSecondary, lineHeight: 22, marginBottom: 32, textAlign: 'center' },
  avatarArea: { alignItems: 'center', marginBottom: 32 },
  avatarImage: { width: 160, height: 160, borderRadius: 80, borderWidth: 3, borderColor: colors.primary },
  avatarPlaceholder: {
    width: 160, height: 160, borderRadius: 80, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border, borderStyle: 'dashed',
  },
  placeholderIcon: { fontSize: 40, marginBottom: 8 },
  placeholderText: { fontSize: 14, color: colors.textMuted },
  buttonGroup: { gap: 12 },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 16, paddingVertical: 18, paddingHorizontal: 20, gap: 12,
  },
  optionIcon: { fontSize: 24 },
  optionText: { fontSize: 16, fontWeight: '500', color: colors.text },
  removeBtn: { alignItems: 'center', marginTop: 20, paddingVertical: 12 },
  removeText: { fontSize: 15, color: colors.secondary, fontWeight: '500' },
  footer: { paddingHorizontal: 24, paddingBottom: 32 },
  saveButton: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  saveButtonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
});
