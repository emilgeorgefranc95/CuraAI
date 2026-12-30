import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Image,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';

function MiniHomeMockup() {
  return (
    <View style={mockStyles.phoneFrame}>
      <View style={mockStyles.phoneScreen}>
        <View style={mockStyles.miniGreeting}>
          <View style={[mockStyles.miniCircle, { backgroundColor: colors.primaryLight }]}>
            <Text style={{ fontSize: 12 }}>👩‍💼</Text>
          </View>
          <View style={mockStyles.miniBubble}>
            <Text style={mockStyles.miniText}>Good morning! 3 doses today</Text>
          </View>
        </View>
        <View style={mockStyles.miniDoseCard}>
          <Text style={{ fontSize: 14 }}>💊</Text>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={mockStyles.miniMedName}>Metformin 500mg</Text>
            <Text style={mockStyles.miniMedTime}>Morning · 8:00 AM</Text>
          </View>
          <View style={mockStyles.miniCheckBtn}>
            <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>✓</Text>
          </View>
        </View>
        <View style={mockStyles.miniDoseCard}>
          <Text style={{ fontSize: 14 }}>💉</Text>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={mockStyles.miniMedName}>Insulin 10 units</Text>
            <Text style={mockStyles.miniMedTime}>Before lunch · 12:30 PM</Text>
          </View>
          <View style={mockStyles.miniSnoozeBtn}>
            <Text style={{ fontSize: 10 }}>⏰</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function MiniMedicinesMockup() {
  return (
    <View style={mockStyles.phoneFrame}>
      <View style={mockStyles.phoneScreen}>
        <Text style={mockStyles.miniScreenTitle}>My Medicines</Text>
        {['Metformin', 'Insulin', 'Vitamin D3'].map((name, i) => (
          <View key={i} style={mockStyles.miniMedCard}>
            <Text style={{ fontSize: 14 }}>{['💊', '💉', '🟡'][i]}</Text>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={mockStyles.miniMedName}>{name}</Text>
              <Text style={mockStyles.miniMedTime}>{['Tablet', 'Injection', 'Capsule'][i]}</Text>
            </View>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>›</Text>
          </View>
        ))}
        <View style={mockStyles.miniAddBtn}>
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>+ Add</Text>
        </View>
      </View>
    </View>
  );
}

function MiniChatMockup() {
  return (
    <View style={mockStyles.phoneFrame}>
      <View style={mockStyles.phoneScreen}>
        <Text style={mockStyles.miniScreenTitle}>Chat with CuraAI</Text>
        <View style={[mockStyles.chatBubble, mockStyles.chatBubbleUser]}>
          <Text style={mockStyles.chatText}>Can I take metformin with coffee?</Text>
        </View>
        <View style={[mockStyles.chatBubble, mockStyles.chatBubbleAI]}>
          <Text style={[mockStyles.chatText, { color: '#fff' }]}>Coffee is fine! Just take it with food to avoid stomach upset 😊</Text>
        </View>
        <View style={mockStyles.miniInputBar}>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>Ask me anything...</Text>
        </View>
      </View>
    </View>
  );
}

function MiniProfileMockup() {
  return (
    <View style={mockStyles.phoneFrame}>
      <View style={mockStyles.phoneScreen}>
        <View style={mockStyles.profileHeader}>
          <View style={[mockStyles.miniCircle, { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primaryLight }]}>
            <Text style={{ fontSize: 18 }}>👤</Text>
          </View>
          <View style={{ marginLeft: 8 }}>
            <Text style={[mockStyles.miniMedName, { fontSize: 13 }]}>Your Name</Text>
            <Text style={mockStyles.miniMedTime}>Edit Profile</Text>
          </View>
        </View>
        {['🔔 Notifications', '👥 Caregiver', '🎨 Avatar', '📊 Reports'].map((item, i) => (
          <View key={i} style={mockStyles.profileRow}>
            <Text style={{ fontSize: 11, color: colors.text }}>{item}</Text>
            <Text style={{ fontSize: 10, color: colors.textMuted }}>›</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function MiniTabBar({ activeTab }: { activeTab: string | null }) {
  const tabs = [
    { key: 'home', icon: '🏠', label: 'Home' },
    { key: 'meds', icon: '💊', label: 'Meds' },
    { key: 'chat', icon: '💬', label: 'Chat' },
    { key: 'profile', icon: '👤', label: 'Profile' },
  ];
  return (
    <View style={mockStyles.tabBar}>
      {tabs.map(tab => (
        <View
          key={tab.key}
          style={[mockStyles.tabItem, activeTab === tab.key && mockStyles.tabItemActive]}
        >
          <Text style={{ fontSize: 14 }}>{tab.icon}</Text>
          <Text style={[
            mockStyles.tabLabel,
            activeTab === tab.key && { color: colors.primary, fontWeight: '700' },
          ]}>{tab.label}</Text>
        </View>
      ))}
    </View>
  );
}

const STEPS = [
  {
    emoji: '👋',
    title: 'Welcome to CuraAI!',
    subtitle: 'Your caring medication companion',
    description: "Let's take a quick tour so you feel right at home. This will only take a minute!",
    avatarSays: "Hi! I'm so glad you're here. Let me show you around — it'll be quick, I promise!",
    color: colors.primary,
    mockup: null,
    activeTab: null,
  },
  {
    emoji: '🏠',
    title: 'Home — Your Daily Dashboard',
    subtitle: 'See what you need to take today',
    description: "Your home screen shows today's medicines. Tap the green ✓ to log a dose, or ⏰ to snooze it.",
    avatarSays: "This is where I'll remind you every day. Just tap the checkmark when you've taken your medicine!",
    color: '#4CAF50',
    mockup: 'home',
    activeTab: 'home',
  },
  {
    emoji: '💊',
    title: 'Medicines — Your Full List',
    subtitle: 'Manage all your medications',
    description: "All your medicines in one place with types, dosages, and stock. Tap + to add new ones.",
    avatarSays: "All your medicines in one place. I'll keep track of your stock too — no running out!",
    color: '#FF6B6B',
    mockup: 'meds',
    activeTab: 'meds',
  },
  {
    emoji: '💬',
    title: 'Chat — Ask Me Anything',
    subtitle: 'AI-powered medication guidance',
    description: "Ask about side effects, food rules, or what to do if you missed a dose.",
    avatarSays: "Got a question about your medicine? Just ask me. I won't judge — I'm here to help!",
    color: '#7C3AED',
    mockup: 'chat',
    activeTab: 'chat',
  },
  {
    emoji: '👤',
    title: 'Profile — Your Settings',
    subtitle: 'Customize everything',
    description: "Edit your profile, adjust notifications, and add a caregiver who gets alerted if you miss a dose.",
    avatarSays: "You can change anything about how I remind you here. Make it yours!",
    color: '#F59E0B',
    mockup: 'profile',
    activeTab: 'profile',
  },
  {
    emoji: '🔔',
    title: 'Smart Reminders',
    subtitle: 'Gentle nudges, not alarms',
    description: "CuraAI sends warm reminders that persist until you respond — no silent dismissals.",
    avatarSays: "I'll gently nudge you, not shout. And I won't go away until you tell me you've taken it!",
    color: '#EC4899',
    mockup: null,
    activeTab: null,
  },
  {
    emoji: '🔥',
    title: 'Streaks & Progress',
    subtitle: 'Stay motivated every day',
    description: "Build streaks by taking all daily medicines. The History tab tracks your calendar.",
    avatarSays: "Let's build a streak together! I'll cheer you on every step of the way.",
    color: '#EF6C00',
    mockup: null,
    activeTab: null,
  },
  {
    emoji: '🚀',
    title: "You're All Set!",
    subtitle: "Let's get started",
    description: "That's everything! You can replay this tutorial anytime from Profile.",
    avatarSays: "We make a great team! Let's do this together. I'll be right here whenever you need me.",
    color: colors.primary,
    mockup: null,
    activeTab: null,
  },
];

export default function TutorialScreen({ navigation }: any) {
  const [currentStep, setCurrentStep] = useState(0);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [avatarName, setAvatarName] = useState('');
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => {
      const uri = await AsyncStorage.getItem('avatarUrl');
      const name = await AsyncStorage.getItem('avatarName');
      const hasCustom = await AsyncStorage.getItem('hasCustomAvatar');
      if (hasCustom === 'true' && uri) {
        setAvatarUri(uri);
        setAvatarName(name || 'Your loved one');
      }
    })();
  }, []);

  const hasAvatar = !!avatarUri;

  const goToStep = (index: number) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setCurrentStep(index);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      goToStep(currentStep + 1);
    } else {
      finishTutorial();
    }
  };

  const finishTutorial = async () => {
    await AsyncStorage.setItem('tutorialCompleted', 'true');
    navigation.replace('MainTabs');
  };

  const step = STEPS[currentStep];
  const isLast = currentStep === STEPS.length - 1;

  const renderMockup = () => {
    switch (step.mockup) {
      case 'home': return <MiniHomeMockup />;
      case 'meds': return <MiniMedicinesMockup />;
      case 'chat': return <MiniChatMockup />;
      case 'profile': return <MiniProfileMockup />;
      default: return null;
    }
  };

  return (
    <View style={styles.container}>
      {!isLast && (
        <TouchableOpacity style={styles.skipButton} onPress={finishTutorial}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {hasAvatar ? (
            <View style={styles.avatarContainer}>
              <Image source={{ uri: avatarUri! }} style={styles.avatarImage} />
              <Text style={styles.avatarNameBadge}>{avatarName}</Text>
            </View>
          ) : (
            <View style={[styles.emojiCircle, { backgroundColor: step.color + '15' }]}>
              <Text style={styles.emoji}>{step.emoji}</Text>
            </View>
          )}

          <Text style={[styles.title, { color: step.color }]}>{step.title}</Text>
          <Text style={styles.subtitle}>{step.subtitle}</Text>

          {hasAvatar ? (
            <View style={styles.speechBubble}>
              <View style={[styles.speechTail, { borderBottomColor: step.color }]} />
              <View style={[styles.speechBubbleInner, { backgroundColor: step.color }]}>
                <Text style={styles.speechText}>{step.avatarSays}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.descriptionCard}>
              <Text style={styles.description}>{step.description}</Text>
            </View>
          )}

          {step.mockup && (
            <View style={styles.mockupContainer}>
              {renderMockup()}
              {step.activeTab && <MiniTabBar activeTab={step.activeTab} />}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <View style={styles.dotsContainer}>
        {STEPS.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => goToStep(i)}>
            <View
              style={[
                styles.dot,
                i === currentStep
                  ? { backgroundColor: step.color, width: 24 }
                  : { backgroundColor: colors.borderLight },
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttonsContainer}>
        {currentStep > 0 && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => goToStep(currentStep - 1)}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.nextButton,
            { backgroundColor: step.color },
            currentStep === 0 && { flex: 1 },
          ]}
          onPress={handleNext}
        >
          <Text style={styles.nextButtonText}>
            {isLast ? "Let's Go!" : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.stepCounter}>
        {currentStep + 1} of {STEPS.length}
      </Text>
    </View>
  );
}

const mockStyles = StyleSheet.create({
  phoneFrame: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 10,
    width: '100%',
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.card,
  },
  phoneScreen: { gap: 6 },
  miniGreeting: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniCircle: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  miniBubble: {
    flex: 1, backgroundColor: colors.background, borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  miniText: { fontSize: 10, color: colors.text },
  miniDoseCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background,
    borderRadius: 10, padding: 8,
  },
  miniMedName: { fontSize: 11, fontWeight: '600', color: colors.text },
  miniMedTime: { fontSize: 9, color: colors.textSecondary },
  miniCheckBtn: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center',
  },
  miniSnoozeBtn: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  miniScreenTitle: {
    fontSize: 12, fontWeight: '700', color: colors.text, marginBottom: 2,
  },
  miniMedCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background,
    borderRadius: 8, padding: 6,
  },
  miniAddBtn: {
    backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 6,
    alignItems: 'center', marginTop: 4,
  },
  chatBubble: { borderRadius: 10, padding: 8, maxWidth: '80%' },
  chatBubbleUser: {
    backgroundColor: colors.background, alignSelf: 'flex-end',
  },
  chatBubbleAI: {
    backgroundColor: colors.primary, alignSelf: 'flex-start',
  },
  chatText: { fontSize: 10, color: colors.text, lineHeight: 14 },
  miniInputBar: {
    backgroundColor: colors.background, borderRadius: 8,
    padding: 6, marginTop: 2,
  },
  profileHeader: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 4,
  },
  profileRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.background, borderRadius: 6, padding: 6,
  },
  tabBar: {
    flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12,
    padding: 6, marginTop: 8, borderWidth: 1, borderColor: colors.border,
  },
  tabItem: {
    flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: 8,
  },
  tabItemActive: { backgroundColor: colors.primaryLight },
  tabLabel: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
});

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.background,
    paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40,
  },
  skipButton: {
    position: 'absolute', top: 56, right: 24, zIndex: 10,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  skipText: { color: colors.textSecondary, fontSize: 16, fontWeight: '500' },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', width: '100%' },
  avatarContainer: { alignItems: 'center', marginBottom: 16 },
  avatarImage: {
    width: 80, height: 80, borderRadius: 40,
    borderWidth: 3, borderColor: colors.primary,
  },
  avatarNameBadge: {
    marginTop: 6, fontSize: 13, fontWeight: '600', color: colors.primary,
    backgroundColor: colors.primaryLight, paddingHorizontal: 12,
    paddingVertical: 3, borderRadius: 10, overflow: 'hidden',
  },
  emojiCircle: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emoji: { fontSize: 40 },
  title: {
    fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 6,
  },
  subtitle: {
    fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: 16,
  },
  speechBubble: { width: '100%', position: 'relative', marginBottom: 12 },
  speechTail: {
    position: 'absolute', top: -8, left: '50%' as any, marginLeft: -6,
    width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
  speechBubbleInner: { borderRadius: 16, padding: 14 },
  speechText: {
    fontSize: 14, lineHeight: 20, color: '#FFFFFF', textAlign: 'center', fontStyle: 'italic',
  },
  descriptionCard: {
    backgroundColor: colors.surface, borderRadius: 14, padding: 16,
    width: '100%', ...shadows.card, marginBottom: 12,
  },
  description: {
    fontSize: 14, lineHeight: 20, color: colors.text, textAlign: 'center',
  },
  mockupContainer: { width: '100%', marginTop: 4, marginBottom: 8 },
  dotsContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    justifyContent: 'center', marginTop: 12, marginBottom: 16,
  },
  dot: { height: 8, width: 8, borderRadius: 4 },
  buttonsContainer: { flexDirection: 'row', gap: 12, width: '100%' },
  backButton: {
    flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  backButtonText: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
  nextButton: {
    flex: 2, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', ...shadows.button,
  },
  nextButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  stepCounter: {
    marginTop: 12, fontSize: 13, color: colors.textMuted, textAlign: 'center',
  },
});
