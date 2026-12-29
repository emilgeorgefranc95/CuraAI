import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

export default function SignUpScreen({ navigation }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [age, setAge] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing fields', 'Please fill in name, email and password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.signup({
        name: name.trim(),
        email: email.trim(),
        password,
        age: age ? parseInt(age) : undefined,
        weight_kg: weightKg ? parseFloat(weightKg) : undefined,
        height_cm: heightCm ? parseFloat(heightCm) : undefined,
      });
      await AsyncStorage.setItem('userId', res.user.id);
      await AsyncStorage.setItem('userName', res.user.name);
      navigation.reset({ index: 0, routes: [{ name: 'OnboardingCompanion' }] });
    } catch (err: any) {
      const msg = err.message || 'Sign up failed';
      Alert.alert('Error', msg.includes('{') ? 'Sign up failed. Try again.' : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
        <Text style={styles.backText}>{'← Back'}</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Set up your CuraAI profile</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TextInput style={styles.input} placeholder="Full Name *" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Email *" placeholderTextColor={colors.textMuted} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Password *" placeholderTextColor={colors.textMuted} value={password} onChangeText={setPassword} secureTextEntry />
        <TextInput style={styles.input} placeholder="Confirm Password *" placeholderTextColor={colors.textMuted} value={confirm} onChangeText={setConfirm} secureTextEntry />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Profile (optional)</Text>
        <View style={styles.row}>
          <TextInput style={[styles.input, styles.halfInput]} placeholder="Age" placeholderTextColor={colors.textMuted} value={age} onChangeText={setAge} keyboardType="numeric" />
          <TextInput style={[styles.input, styles.halfInput]} placeholder="Weight (kg)" placeholderTextColor={colors.textMuted} value={weightKg} onChangeText={setWeightKg} keyboardType="decimal-pad" />
        </View>
        <TextInput style={styles.input} placeholder="Height (cm)" placeholderTextColor={colors.textMuted} value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" />
      </View>

      <TouchableOpacity style={[styles.signUpBtn, loading && styles.disabledBtn]} onPress={handleSignUp} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signUpBtnText}>Create Account</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SignIn')} style={styles.switchLink}>
        <Text style={styles.switchText}>
          Already have an account? <Text style={styles.switchBold}>Sign In</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60 },
  back: { marginBottom: 24 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 32 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },
  signUpBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    ...shadows.button,
  },
  disabledBtn: { opacity: 0.7 },
  signUpBtnText: { color: colors.textOnPrimary, fontSize: 16, fontWeight: '600' },
  switchLink: { alignItems: 'center', marginTop: 24, paddingBottom: 32 },
  switchText: { fontSize: 14, color: colors.textSecondary },
  switchBold: { color: colors.primary, fontWeight: '600' },
});
