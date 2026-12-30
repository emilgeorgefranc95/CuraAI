import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const GOOGLE_CLIENT_ID = '561059547208-j0b0faddm2h6jp3cmd8doff38lhr3600.apps.googleusercontent.com';

export default function AuthScreen({ navigation }: any) {
  const [googleLoading, setGoogleLoading] = useState(false);

  // On page load, check if we're returning from a Google OAuth redirect
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;

    if (hash.includes('access_token')) {
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get('access_token');
      // Clear the hash immediately
      window.history.replaceState(null, '', window.location.pathname);

      if (!accessToken) return;

      (async () => {
        try {
          setGoogleLoading(true);

          const userInfoRes = await fetch('https://www.googleapis.com/userinfo/v2/me', {
            headers: { Authorization: 'Bearer ' + accessToken },
          });

          if (!userInfoRes.ok) {
            throw new Error('Failed to fetch Google profile');
          }

          const userInfo = await userInfoRes.json();

          if (!userInfo.id || !userInfo.email) {
            Alert.alert('Error', 'Could not get your Google account info.');
            setGoogleLoading(false);
            return;
          }

          const res = await api.googleAuth({
            google_id: userInfo.id,
            email: userInfo.email,
            name: userInfo.name || userInfo.given_name || 'User',
            avatar_url: userInfo.picture,
          });

          await AsyncStorage.setItem('userId', res.user.id);
          await AsyncStorage.setItem('userName', res.user.name);

          if (res.isNew) {
            navigation.reset({ index: 0, routes: [{ name: 'AvatarOnboarding' }] });
          } else {
            await AsyncStorage.setItem('onboarded', 'true');
            navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
          }
        } catch (err: any) {
          Alert.alert('Sign-in Error', err.message || 'Google sign-in failed.');
          setGoogleLoading(false);
        }
      })();
    }
  }, []);

  const handleGooglePressWeb = () => {
    // Redirect directly to Google's OAuth endpoint (no popup)
    const redirectUri = window.location.origin;
    const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth' +
      '?client_id=' + encodeURIComponent(GOOGLE_CLIENT_ID) +
      '&redirect_uri=' + encodeURIComponent(redirectUri) +
      '&response_type=token' +
      '&scope=' + encodeURIComponent('openid profile email') +
      '&prompt=select_account';

    window.location.href = authUrl;
  };

  const onGooglePress = () => {
    if (Platform.OS === 'web') {
      handleGooglePressWeb();
    } else {
      // Native: use expo-auth-session
      handleGooglePressNative();
    }
  };

  const handleGooglePressNative = async () => {
    try {
      setGoogleLoading(true);
      const AuthSessionModule = require('expo-auth-session');
      const redirectUri = AuthSessionModule.makeRedirectUri({ scheme: 'com.curaai.app' });

      const authRequest = new AuthSessionModule.AuthRequest({
        clientId: GOOGLE_CLIENT_ID,
        redirectUri,
        scopes: ['openid', 'profile', 'email'],
        responseType: AuthSessionModule.ResponseType.Token,
      });

      const result = await authRequest.promptAsync({
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      });

      if (result?.type === 'success' && result.params?.access_token) {
        // For native, do the same flow as web
        const token = result.params.access_token;
        const uRes = await fetch('https://www.googleapis.com/userinfo/v2/me', {
          headers: { Authorization: 'Bearer ' + token },
        });
        const uInfo = await uRes.json();
        const r = await api.googleAuth({
          google_id: uInfo.id, email: uInfo.email,
          name: uInfo.name || 'User', avatar_url: uInfo.picture,
        });
        await AsyncStorage.setItem('userId', r.user.id);
        await AsyncStorage.setItem('userName', r.user.name);
        if (r.isNew) {
          navigation.reset({ index: 0, routes: [{ name: 'AvatarOnboarding' }] });
        } else {
          await AsyncStorage.setItem('onboarded', 'true');
          navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
        }
      }
    } catch (err) {
      console.error('[CuraAI] Native Google auth error:', err);
      Alert.alert('Error', 'Google sign-in failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoSection}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>💊</Text>
        </View>
        <Text style={styles.title}>CuraAI</Text>
        <Text style={styles.subtitle}>Your caring medication companion</Text>
      </View>

      <View style={styles.buttonSection}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('SignUp')}
        >
          <Text style={styles.primaryBtnText}>Create Account</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('SignIn')}
        >
          <Text style={styles.secondaryBtnText}>Sign In</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={[styles.googleBtn, googleLoading && styles.googleBtnDisabled]}
          onPress={onGooglePress}
          disabled={googleLoading}
        >
          {googleLoading ? (
            <ActivityIndicator size="small" color="#4285F4" />
          ) : (
            <>
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleBtnText}>Continue with Google</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.terms}>
        By continuing, you agree to our Terms of Service and Privacy Policy
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 36,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  buttonSection: {
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    ...shadows.button,
  },
  primaryBtnText: {
    color: colors.textOnPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondaryBtnText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: colors.textMuted,
    fontSize: 14,
  },
  googleBtn: {
    backgroundColor: colors.surface,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  googleBtnDisabled: {
    opacity: 0.6,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleBtnText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
  },
  terms: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 32,
    lineHeight: 18,
  },
});
