import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function ProfileScreen({ navigation }: any) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userAge, setUserAge] = useState<number | null>(null);
  const [weightKg, setWeightKg] = useState<number | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [medCount, setMedCount] = useState(0);
  const [companionName, setCompanionName] = useState('Kiora');
  const [companionEmoji, setCompanionEmoji] = useState('\ud83d\udc69\u200d\ud83d\udcbc');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const name = await AsyncStorage.getItem('userName');
        const cName = await AsyncStorage.getItem('companionName');
        const cEmoji = await AsyncStorage.getItem('companionEmoji');
        if (name) setUserName(name);
        if (cName) setCompanionName(cName);
        if (cEmoji) setCompanionEmoji(cEmoji);

        try {
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            const user = await api.getUser(userId);
            if (user) {
              if (user.email) setUserEmail(user.email);
              if (user.age) setUserAge(user.age);
              if (user.weight_kg) setWeightKg(user.weight_kg);
              if (user.height_cm) setHeightCm(user.height_cm);
              if (user.blood_type) setBloodType(user.blood_type);
              if (user.allergies) setAllergies(user.allergies);
              if (user.streak_current) setStreak(user.streak_current);
              if (user.avatar_url) setAvatarUrl(user.avatar_url);
            }
            const meds = await api.getMedicines(userId);
            setMedCount(meds?.length || 0);
          }
        } catch {}
      })();
    }, [])
  );

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive', onPress: async () => {
          await AsyncStorage.clear();
          navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
        },
      },
    ]);
  };

  const profileMeta = [
    userAge ? `Age ${userAge}` : null,
    medCount > 0 ? `${medCount} medicines` : null,
    weightKg ? `${weightKg} kg` : null,
    heightCm ? `${heightCm} cm` : null,
  ].filter(Boolean).join(' \u00b7 ');

  const sections = [
    { icon: '\ud83d\udc64', title: 'Personal', desc: profileMeta || 'Name, age, meal times', onPress: () => navigation.navigate('EditProfile') },
    { icon: '\ud83d\udcf7', title: 'Reminder Avatar', desc: avatarUrl ? 'Custom avatar set' : 'Upload a photo of your loved one', onPress: () => navigation.navigate('AvatarUpload') },
    { icon: companionEmoji, title: 'My Companion', desc: `${companionName} \u00b7 Warm Concierge`, onPress: () => {} },
    { icon: '\ud83d\udd14', title: 'Notifications', desc: 'Gentle reminders \u00b7 15 min snooze', onPress: () => {} },
  ];

  const healthSection = [
    bloodType ? { icon: '\ud83e\ude78', title: 'Blood Type', desc: bloodType } : null,
    allergies ? { icon: '\u26a0\ufe0f', title: 'Allergies', desc: allergies } : null,
  ].filter(Boolean) as { icon: string; title: string; desc: string }[];

  const sections2 = [
    { icon: '\u2764\ufe0f', title: 'Caregiver', desc: 'Add a caregiver for missed-dose alerts', onPress: () => navigation.navigate('CaregiverSettings') },
  ];

  const sections3 = [
    { icon: '\ud83c\udfe5', title: 'Doctor & Pharmacy', desc: 'Saved contacts', onPress: () => {} },
    { icon: '\u2139\ufe0f', title: 'About CuraAI', desc: 'Version 1.0 \u00b7 Privacy Policy & Terms', onPress: () => {} },
    { icon: '\ud83c\udf93', title: 'Replay Tutorial', desc: 'Walk through the app features again', onPress: () => navigation.navigate('Tutorial') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.profileCard} onPress={() => navigation.navigate('EditProfile')}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.profileAvatarImage} />
          ) : (
            <View style={styles.profileAvatar}>
              <Text style={styles.profileInitial}>{userName.charAt(0).toUpperCase() || 'C'}</Text>
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userName || 'User'}</Text>
            {userEmail ? <Text style={styles.profileEmail}>{userEmail}</Text> : null}
            <Text style={styles.profileMeta}>{profileMeta || 'Set up your profile'}</Text>
          </View>
          <Text style={styles.editIcon}>{'\u270e'}</Text>
        </TouchableOpacity>

        {streak > 0 && (
          <View style={styles.streakCard}>
            <Text style={styles.streakEmoji}>{'\ud83d\udd25'}</Text>
            <View>
              <Text style={styles.streakTitle}>{streak}-day streak!</Text>
              <Text style={styles.streakDesc}>Keep taking your medicines on time</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          {sections.map((s, i) => (
            <TouchableOpacity key={i} style={styles.row} onPress={s.onPress}>
              <View style={styles.rowIcon}>
                <Text style={styles.rowEmoji}>{s.icon}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{s.title}</Text>
                <Text style={styles.rowDesc}>{s.desc}</Text>
              </View>
              <Text style={styles.chevron}>{'\u203a'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {healthSection.length > 0 && (
          <View style={styles.section}>
            {healthSection.map((s, i) => (
              <View key={i} style={styles.row}>
                <View style={styles.rowIcon}>
                  <Text style={styles.rowEmoji}>{s.icon}</Text>
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{s.title}</Text>
                  <Text style={styles.rowDesc}>{s.desc}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section}>
          {sections2.map((s, i) => (
            <TouchableOpacity key={i} style={styles.row} onPress={s.onPress}>
              <View style={styles.rowIcon}>
                <Text style={styles.rowEmoji}>{s.icon}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{s.title}</Text>
                <Text style={styles.rowDesc}>{s.desc}</Text>
              </View>
              <Text style={styles.chevron}>{'\u203a'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          {sections3.map((s, i) => (
            <TouchableOpacity key={i} style={styles.row} onPress={s.onPress}>
              <View style={styles.rowIcon}>
                <Text style={styles.rowEmoji}>{s.icon}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{s.title}</Text>
                <Text style={styles.rowDesc}>{s.desc}</Text>
              </View>
              <Text style={styles.chevron}>{'\u203a'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { paddingBottom: 32 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24,
    paddingTop: 24, paddingBottom: 20, gap: 16,
  },
  profileAvatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.primary,
  },
  profileAvatarImage: {
    width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: colors.primary,
  },
  profileInitial: { fontSize: 28, fontWeight: '700', color: colors.primary },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 22, fontWeight: '700', color: colors.text },
  profileEmail: { fontSize: 13, color: colors.textMuted, marginTop: 1 },
  profileMeta: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  streakCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16,
    backgroundColor: '#FFF3E0', borderRadius: 14, padding: 14, gap: 12,
  },
  streakEmoji: { fontSize: 28 },
  streakTitle: { fontSize: 16, fontWeight: '700', color: '#E65100' },
  streakDesc: { fontSize: 13, color: '#BF360C' },
  signOutBtn: {
    marginHorizontal: 20, marginTop: 8, marginBottom: 32, paddingVertical: 16,
    borderRadius: 12, borderWidth: 1, borderColor: colors.danger, alignItems: 'center',
  },
  signOutText: { fontSize: 16, fontWeight: '600', color: colors.danger },
  editBtn: { padding: 8 },
  editIcon: { fontSize: 20, color: colors.textSecondary },
  section: {
    backgroundColor: colors.surface, marginHorizontal: 20, borderRadius: 16,
    marginBottom: 16, ...shadows.card as any,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.borderLight,
  },
  rowIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  rowEmoji: { fontSize: 20 },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  rowDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  chevron: { fontSize: 24, color: colors.textMuted },
});
