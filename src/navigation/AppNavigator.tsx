import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

import AuthScreen from '../screens/AuthScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import MedicinesScreen from '../screens/MedicinesScreen';
import MedicineDetailScreen from '../screens/MedicineDetailScreen';
import ChatScreen from '../screens/ChatScreen';
import ProfileScreen from '../screens/ProfileScreen';
import HistoryScreen from '../screens/HistoryScreen';
import OnboardingWelcome from '../screens/OnboardingWelcome';
import OnboardingCompanion from '../screens/OnboardingCompanion';
import SetupProfile from '../screens/SetupProfile';
import AddMedicine from '../screens/AddMedicine';
import EditProfileScreen from '../screens/EditProfileScreen';
import AvatarUploadScreen from '../screens/AvatarUploadScreen';
import AvatarOnboardingScreen from '../screens/AvatarOnboardingScreen';
import TutorialScreen from '../screens/TutorialScreen';
import PrescriptionScanScreen from '../screens/PrescriptionScanScreen';
import CaregiverSettingsScreen from '../screens/CaregiverSettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: '🏠',
    Medicines: '💊',
    Chat: '💬',
    Profile: '👤',
  };
  return (
    <View style={styles.tabIcon}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{icons[name]}</Text>
      <Text style={[styles.tabLabel, { color: focused ? colors.primary : colors.textMuted }]}>
        {name}
      </Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Medicines" component={MedicinesScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ isOnboarded }: { isOnboarded: boolean }) {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isOnboarded ? 'MainTabs' : 'Auth'}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Auth" component={AuthScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="OnboardingWelcome" component={OnboardingWelcome} />
        <Stack.Screen name="AvatarOnboarding" component={AvatarOnboardingScreen} />
        <Stack.Screen name="OnboardingCompanion" component={OnboardingCompanion} />
        <Stack.Screen name="SetupProfile" component={SetupProfile} />
        <Stack.Screen name="AddMedicine" component={AddMedicine} />
        <Stack.Screen name="Tutorial" component={TutorialScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="MedicineDetail" component={MedicineDetailScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="AvatarUpload" component={AvatarUploadScreen} />
        <Stack.Screen name="PrescriptionScan" component={PrescriptionScanScreen} />
        <Stack.Screen name="CaregiverSettings" component={CaregiverSettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 70,
    paddingBottom: 8,
    paddingTop: 8,
    backgroundColor: colors.surface,
    borderTopColor: colors.borderLight,
    borderTopWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
});
