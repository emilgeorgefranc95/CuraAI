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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';

export default function AvatarOnboardingScreen({ navigation }: any) {
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [lovedOneName, setLovedOneName] = useState('');
  const [loading, setLoading] = useState(false);

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) return;

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleContinue = async () => {
    if (avatarUri) {
      setLoading(true);
      await AsyncStorage.setItem('avatarUrl', avatarUri);
      await AsyncStorage.setItem('avatarName', lovedOneName || 'Your loved one');
      await AsyncStorage.setItem('hasCustomAvatar', 'true');
      setLoading(false);
      navigation.navigate('SetupProfile');
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem('hasCustomAvatar', 'false');
    navigation.navigate('OnboardingCompanion');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Text style={styles.title}>Make your reminders{'\n'}feel personal</Text>
        <Text style={styles.subtitle}>
          Upload a photo of someone you love — a spouse, parent, friend, or anyone who cares about you.
        </Text>

        {/* Avatar preview */}
        <TouchableOpacity
          style={styles.avatarArea}
          onPress={() => pickImage(false)}
          activeOpacity={0.8}
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderIcon}>📷</Text>
              <Text style={styles.avatarPlaceholderText}>Tap to choose a photo</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Photo source buttons */}
        {!avatarUri && (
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

        {/* Name input (shown after photo is picked) */}
        {avatarUri && (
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
            <TouchableOpacity onPress={() => setAvatarUri(null)}>
              <Text style={styles.changePhotoText}>Change photo</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Privacy notice */}
        <View style={styles.privacyCard}>
          <Text style={styles.privacyIcon}>🔒</Text>
          <Text style={styles.privacyText}>
            This photo stays on your phone only. It's never uploaded, shared, or used for anything other than making your reminders warmer.
          </Text>
        </View>

        {/* Why we ask */}
        <View style={styles.whyCard}>
          <Text style={styles.whyTitle}>Why a photo?</Text>
          <Text style={styles.whyText}>
            Research shows people respond better to reminders from someone they care about than from an app. Your loved one's face turns a cold alert into a gentle nudge.
          </Text>
        </View>
      </View>

      {/* Bottom buttons */}
      <View style={styles.bottomButtons}>
        {avatarUri ? (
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
        ) : (
          <View style={styles.placeholderSpace} />
        )}

        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>
            Skip — I'll use a default companion instead
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 23,
    paddingHorizontal: 8,
  },
  avatarArea: {
    width: 160,
    height: 160,
    borderRadius: 80,
    overflow: 'hidden',
    marginBottom: 20,
    ...shadows.card,
  },
  avatarImage: {
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  avatarPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  avatarPlaceholderIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  avatarPlaceholderText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '500',
  },
  sourceButtons: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  sourceButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    ...shadows.card,
  },
  sourceIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  sourceLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  nameSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  nameLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  nameInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  nameInput: {
    flex: 1,
    fontSize: 17,
    color: colors.text,
  },
  nameInputIcon: {
    fontSize: 20,
  },
  changePhotoText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 10,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FFF4',
    borderRadius: 12,
    padding: 14,
    width: '100%',
    gap: 10,
    marginBottom: 10,
  },
  privacyIcon: {
    fontSize: 18,
    marginTop: 1,
  },
  privacyText: {
    flex: 1,
    fontSize: 13,
    color: '#2D6A4F',
    lineHeight: 19,
  },
  whyCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 14,
    width: '100%',
  },
  whyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  whyText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  bottomButtons: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 12,
  },
  continueButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    ...shadows.button,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  placeholderSpace: {
    height: 0,
  },
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipText: {
    color: colors.textMuted,
    fontSize: 15,
  },
});
