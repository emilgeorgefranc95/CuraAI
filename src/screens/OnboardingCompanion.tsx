import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { colors, shadows } from '../theme/colors';

const companions = [
  { id: 'kiora', name: 'Kiora', role: 'Concierge', emoji: '👩‍💼', intro: 'Hi! I\'m Kiora \u2014 organized, warm, and always here to cheer you on.' },
  { id: 'maya', name: 'Maya', role: 'Nurse', emoji: '👩‍⚕️', intro: 'Hey there! I\'m Maya \u2014 calm, caring, and I\'ve got your back.' },
  { id: 'arthur', name: 'Arthur', role: 'Grandparent', emoji: '👴', intro: 'Hello, dear! I\'m Arthur \u2014 patient, gentle, and here to help.' },
];

export default function OnboardingCompanion({ navigation }: any) {
  const [selected, setSelected] = useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>{'\u2190'}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.avatarRow}>
          {companions.map((c, i) => (
            <TouchableOpacity key={c.id} onPress={() => setSelected(i)} style={styles.avatarWrap}>
              <View style={[styles.avatar, selected === i && styles.avatarSelected]}>
                <Text style={styles.avatarEmoji}>{c.emoji}</Text>
              </View>
              <Text style={[styles.avatarName, selected === i && styles.avatarNameActive]}>{c.name}</Text>
              <Text style={styles.avatarRole}>{c.role}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.introCard}>
          <Text style={styles.introText}>"{companions[selected].intro}"</Text>
        </View>

        <Text style={styles.headline}>Choose your companion.</Text>
        <Text style={styles.subtext}>Pick a personality that feels right. They'll check in with you every day.</Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, shadows.button]}
          onPress={() => navigation.navigate('SetupProfile', { companion: companions[selected] })}
        >
          <Text style={styles.buttonText}>Let's go</Text>
        </TouchableOpacity>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  back: { paddingHorizontal: 20, paddingTop: 12 },
  backText: { fontSize: 28, color: colors.text },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  avatarRow: { flexDirection: 'row', gap: 24, marginBottom: 24 },
  avatarWrap: { alignItems: 'center' },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.border,
  },
  avatarSelected: { borderColor: colors.primary, transform: [{ scale: 1.1 }] },
  avatarEmoji: { fontSize: 36 },
  avatarName: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginTop: 8 },
  avatarNameActive: { color: colors.primary },
  avatarRole: { fontSize: 12, color: colors.textMuted },
  introCard: {
    backgroundColor: colors.primaryLight, borderRadius: 16, padding: 16,
    marginBottom: 32, marginHorizontal: 16,
  },
  introText: { fontSize: 15, color: colors.primaryDark, textAlign: 'center', fontStyle: 'italic', lineHeight: 22 },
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
