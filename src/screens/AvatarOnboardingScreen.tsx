import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ActivityIndicator,
  TextInput,
  Animated,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

type AvatarPhase = 'pick' | 'generating' | 'preview';

export default function AvatarOnboardingScreen({ navigation }: any) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cartoonSvg, setCartoonSvg] = useState<string | null>(null);
  const [lovedOneName, setLovedOneName] = useState('');
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<AvatarPhase>('pick');
  const [loadingText, setLoadingText] = useState('Analyzing photo...');
  const [pulseAnim] = useState(new Animated.Value(1));

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  };

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) return;

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setCartoonSvg(null);
      setPhase('pick');
    }
  };

  const handleGenerateAvatar = async () => {
    if (!photoUri) return;

    setPhase('generating');
    setLoading(true);
    startPulse();

    const loadingMessages = [
      'Analyzing photo...',
      'Creating your avatar...',
      'Adding cute details...',
      'Almost there...',
    ];
    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % loadingMessages.length;
      setLoadingText(loadingMessages[msgIdx]);
    }, 2000);

    try {
      let base64: string;
      if (Platform.OS === 'web') {
        const response = await fetch(photoUri);
        const blob = await response.blob();
        base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.readAsDataURL(blob);
        });
      } else {
        base64 = await FileSystem.readAsStringAsync(photoUri, { encoding: FileSystem.EncodingType.Base64 });
      }

      const result = await api.generateAvatar(base64);

      if (result.isCartoon && result.avatar) {
        setCartoonSvg(result.avatar);
      }
      setPhase('preview');
    } catch (err) {
      console.error('Avatar generation error:', err);
      setPhase('preview');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    setLoading(true);
    try {
      let persistUri = photoUri || '';
      if (Platform.OS === 'web' && photoUri && photoUri.startsWith('blob:')) {
        const response = await fetch(photoUri);
        const blob = await response.blob();
        persistUri = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }
      await AsyncStorage.setItem('avatarUrl', persistUri);
      await AsyncStorage.setItem('avatarName', lovedOneName || 'Your loved one');
      await AsyncStorage.setItem('hasCustomAvatar', 'true');
      if (cartoonSvg) {
        await AsyncStorage.setItem('avatarSvg', cartoonSvg);
      }
    } catch (err) {
      console.error('Error saving avatar:', err);
    }
    setLoading(false);
    navigation.navigate('SetupProfile');
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem('hasCustomAvatar', 'false');
    navigation.navigate('OnboardingCompanion');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Make your reminders{'\n'}feel personal</Text>
        <Text style={styles.subtitle}>
          Upload a photo of someone you love — we'll create a cute cartoon avatar that reminds you to take your medicine.
        </Text>

        {phase === 'generating' ? (
          <View style={styles.generatingSection}>
            <Animated.View style={[styles.generatingCircle, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.generatingEmoji}>🎨</Text>
            </Animated.View>
            <Text style={styles.generatingTitle}>Creating your avatar...</Text>
            <Text style={styles.generatingSubtext}>{loadingText}</Text>
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 16 }} />
          </View>
        ) : phase === 'preview' ? (
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Meet your reminder buddy!</Text>

            <View style={styles.previewRow}>
              {photoUri && (
                <View style={styles.previewItem}>
                  <Image source={{ uri: photoUri }} style={styles.previewPhoto} />
                  <Text style={styles.previewLabel}>Original</Text>
                </View>
              )}
              <Text style={styles.previewArrow}>→</Text>
              <View style={styles.previewItem}>
                <View style={styles.cartoonFrame}>
                  {cartoonSvg ? (
                    <View style={styles.cartoonCircle}>
                      <Text style={styles.cartoonEmoji}>🧑‍🎨</Text>
                    </View>
                  ) : (
                    <Image source={{ uri: photoUri! }} style={styles.previewCartoon} />
                  )}
                </View>
                <Text style={styles.previewLabel}>{cartoonSvg ? 'Avatar' : 'Your photo'}</Text>
              </View>
            </View>

            <View style={styles.nameSection}>
              <Text style={styles.nameLabel}>What's their name?</Text>
              <View style={styles.nameInputWrapper}>
                <Text style={styles.nameInputIcon}>💜</Text>
                <TextInput
                  style={styles.nameInput}
                  placeholder="e.g. Christy, Mom, Dad..."
                  placeholderTextColor={colors.textMuted}
                  value={lovedOneName}
                  onChangeText={setLovedOneName}
                />
              </View>
            </View>

            <TouchableOpacity onPress={() => { setPhase('pick'); setCartoonSvg(null); }}>
              <Text style={styles.changePhotoText}>Try a different photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TouchableOpacity
              style={styles.avatarArea}
              onPress={() => pickImage(false)}
              activeOpacity={0.8}
            >
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarPlaceholderIcon}>📷</Text>
                  <Text style={styles.avatarPlaceholderText}>Tap to choose a photo</Text>
                </View>
              )}
            </TouchableOpacity>

            {!photoUri && (
              <View style={styles.sourceButtons}>
                <TouchableOpacity style={styles.sourceButton} onPress={() => pickImage(false)}>
                  <Text style={styles.sourceIcon}>🖼️</Text>
                  <Text style={styles.sourceLabel}>Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sourceButton} onPress={() => pickImage(true)}>
                  <Text style={styles.sourceIcon}>📸</Text>
                  <Text style={styles.sourceLabel}>Camera</Text>
                </TouchableOpacity>
              </View>
            )}

            {photoUri && (
              <View style={styles.nameSection}>
                <Text style={styles.nameLabel}>What's their name?</Text>
                <View style={styles.nameInputWrapper}>
                  <Text style={styles.nameInputIcon}>💜</Text>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="e.g. Christy, Mom, Dad..."
                    placeholderTextColor={colors.textMuted}
                    value={lovedOneName}
                    onChangeText={setLovedOneName}
                  />
                </View>
                <TouchableOpacity onPress={() => setPhotoUri(null)}>
                  <Text style={styles.changePhotoText}>Change photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        <View style={styles.privacyCard}>
          <Text style={styles.privacyIcon}>🔒</Text>
          <Text style={styles.privacyText}>
            Your photo is used only to create a cartoon avatar. It stays private and is never shared.
          </Text>
        </View>

        <View style={styles.whyCard}>
          <Text style={styles.whyTitle}>Why a photo?</Text>
          <Text style={styles.whyText}>
            We'll turn it into a cute cartoon avatar that gently reminds you to take your medicine — like a nudge from someone who cares.
          </Text>
        </View>
      </View>

      <View style={styles.bottomButtons}>
        {phase === 'preview' ? (
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.continueButtonText}>
                {lovedOneName ? `Continue with ${lovedOneName}` : 'Continue'}
              </Text>
            )}
          </TouchableOpacity>
        ) : phase === 'pick' && photoUri ? (
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleGenerateAvatar}
            disabled={loading}
          >
            <Text style={styles.continueButtonText}>Create Avatar ✨</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholderSpace} />
        )}

        {phase !== 'generating' && (
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipText}>
              Skip — I'll use a default companion instead
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 48, alignItems: 'center' },
  title: {
    fontSize: 28, fontWeight: '700', color: colors.primary,
    textAlign: 'center', marginBottom: 12, lineHeight: 36,
  },
  subtitle: {
    fontSize: 16, color: colors.textSecondary, textAlign: 'center',
    marginBottom: 28, lineHeight: 23, paddingHorizontal: 8,
  },
  avatarArea: {
    width: 160, height: 160, borderRadius: 80, overflow: 'hidden',
    marginBottom: 20, ...shadows.card,
  },
  avatarImage: { width: 160, height: 160, borderRadius: 80 },
  avatarPlaceholder: {
    width: 160, height: 160, borderRadius: 80, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.primary, borderStyle: 'dashed',
  },
  avatarPlaceholderIcon: { fontSize: 40, marginBottom: 8 },
  avatarPlaceholderText: { fontSize: 13, color: colors.primary, fontWeight: '500' },
  sourceButtons: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  sourceButton: {
    alignItems: 'center', backgroundColor: colors.surface,
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, ...shadows.card,
  },
  sourceIcon: { fontSize: 24, marginBottom: 4 },
  sourceLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },

  generatingSection: { alignItems: 'center', paddingVertical: 40 },
  generatingCircle: {
    width: 120, height: 120, borderRadius: 60, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  generatingEmoji: { fontSize: 56 },
  generatingTitle: {
    fontSize: 22, fontWeight: '700', color: colors.primary, marginBottom: 8,
  },
  generatingSubtext: { fontSize: 15, color: colors.textSecondary },

  previewSection: { alignItems: 'center', width: '100%', marginBottom: 16 },
  previewTitle: {
    fontSize: 22, fontWeight: '700', color: colors.primary, marginBottom: 20,
  },
  previewRow: {
    flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24,
  },
  previewItem: { alignItems: 'center' },
  previewPhoto: {
    width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: colors.border,
  },
  previewArrow: { fontSize: 24, color: colors.primary, fontWeight: '700' },
  cartoonFrame: {
    width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: colors.primary,
    overflow: 'hidden', backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  cartoonCircle: {
    width: 94, height: 94, borderRadius: 47,
    alignItems: 'center', justifyContent: 'center',
  },
  cartoonEmoji: { fontSize: 50 },
  previewCartoon: { width: 94, height: 94, borderRadius: 47 },
  previewLabel: {
    fontSize: 12, color: colors.textSecondary, marginTop: 6, fontWeight: '500',
  },

  nameSection: { width: '100%', alignItems: 'center', marginBottom: 16 },
  nameLabel: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 8 },
  nameInputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    width: '100%', borderWidth: 1, borderColor: colors.border, gap: 10,
  },
  nameInput: { flex: 1, fontSize: 17, color: colors.text },
  nameInputIcon: { fontSize: 20 },
  changePhotoText: { color: colors.primary, fontSize: 14, fontWeight: '500', marginTop: 10 },
  privacyCard: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#F0FFF4',
    borderRadius: 12, padding: 14, width: '100%', gap: 10, marginBottom: 10,
  },
  privacyIcon: { fontSize: 18, marginTop: 1 },
  privacyText: { flex: 1, fontSize: 13, color: '#2D6A4F', lineHeight: 19 },
  whyCard: {
    backgroundColor: colors.primaryLight, borderRadius: 12, padding: 14, width: '100%',
  },
  whyTitle: { fontSize: 14, fontWeight: '600', color: colors.primary, marginBottom: 4 },
  whyText: { fontSize: 13, color: colors.textSecondary, lineHeight: 19 },
  bottomButtons: { paddingHorizontal: 24, paddingBottom: 32, gap: 12 },
  continueButton: {
    backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 14,
    alignItems: 'center', ...shadows.button,
  },
  continueButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  placeholderSpace: { height: 0 },
  skipButton: { paddingVertical: 12, alignItems: 'center' },
  skipText: { color: colors.textMuted, fontSize: 15 },
});
