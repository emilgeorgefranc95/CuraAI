import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { colors, shadows } from '../theme/colors';

export default function OnboardingWelcome({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoIcon}>💊</Text>
          </View>
          <Text style={styles.appName}>CuraAI</Text>
          <Text style={styles.tagline}>Your caring medication companion</Text>
        </View>

        <View style={styles.illustration}>
          <Text style={styles.illustrationEmoji}>🧑‍⚕️</Text>
          <Text style={styles.headline}>Never miss a dose again</Text>
          <Text style={styles.subtext}>
            CuraAI gently reminds you to take your medicines — like a friend who cares.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, shadows.button]}
          onPress={() => navigation.navigate('OnboardingCompanion')}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  logoContainer: { alignItems: 'center', marginBottom: 48 },
  logo: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  logoIcon: { fontSize: 36 },
  appName: { fontSize: 32, fontWeight: '700', color: colors.primary },
  tagline: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
  illustration: { alignItems: 'center' },
  illustrationEmoji: { fontSize: 80, marginBottom: 24 },
  headline: { fontSize: 24, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtext: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', marginTop: 12, lineHeight: 24 },
  footer: { paddingHorizontal: 24, paddingBottom: 32 },
  button: {
    backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: { color: colors.textOnPrimary, fontSize: 17, fontWeight: '600' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary, width: 24 },
});
