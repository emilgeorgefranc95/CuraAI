import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';

const STEPS = [
  {
    emoji: '👋',
    title: 'Welcome to CuraAI!',
    subtitle: 'Your caring medication companion',
    description:
      "Let's take a quick tour so you feel right at home. This will only take a minute!",
    color: colors.primary,
  },
  {
    emoji: '🏠',
    title: 'Home — Your Daily Dashboard',
    subtitle: 'See what you need to take today',
    description:
      "Your home screen shows today's medicines with their times. Tap the green checkmark to log a dose as taken, or the red clock to snooze it. The week strip at the top lets you peek at other days.",
    color: '#4CAF50',
  },
  {
    emoji: '💊',
    title: 'Medicines — Your Full List',
    subtitle: 'Manage all your medications',
    description:
      "See every medicine you've added, with type badges, stock levels, and schedules. Tap a medicine for details — dosage, doctor, refill tracker. Use the + button to add new medicines anytime.",
    color: '#FF6B6B',
  },
  {
    emoji: '💬',
    title: 'Chat — Ask Your Companion',
    subtitle: 'AI-powered medication guidance',
    description:
      'Ask your companion anything about your medicines — what they\'re for, side effects, food rules, or what to do if you missed a dose. Quick-tap chips give instant answers for common questions.',
    color: '#7C3AED',
  },
  {
    emoji: '👤',
    title: 'Profile — Your Settings',
    subtitle: 'Customize everything',
    description:
      "Edit your health profile, upload a reminder avatar of your loved one, adjust notification preferences, and add a caregiver who gets alerted if you miss a dose.",
    color: '#F59E0B',
  },
  {
    emoji: '🔔',
    title: 'Smart Reminders',
    subtitle: 'Gentle nudges, not alarms',
    description:
      "CuraAI sends warm, avatar-driven reminders at the right time. They persist until you respond — no silent dismissals for important meds. Snooze for 15 or 30 minutes if you're busy.",
    color: '#EC4899',
  },
  {
    emoji: '🔥',
    title: 'Streaks & Progress',
    subtitle: 'Stay motivated every day',
    description:
      "Build a streak by taking all your daily medicines. Your streak count shows on the home screen. The History tab tracks your full calendar — green for taken, red for missed.",
    color: '#EF6C00',
  },
  {
    emoji: '🚀',
    title: "You're All Set!",
    subtitle: "Let's get started",
    description:
      "That's everything you need to know. Your companion is ready to help you stay on track. You can replay this tutorial anytime from Profile → About CuraAI.",
    color: colors.primary,
  },
];

export default function TutorialScreen({ navigation }: any) {
  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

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

  const handleSkip = () => {
    finishTutorial();
  };

  const finishTutorial = async () => {
    await AsyncStorage.setItem('tutorialCompleted', 'true');
    navigation.replace('MainTabs');
  };

  const step = STEPS[currentStep];
  const isLast = currentStep === STEPS.length - 1;

  return (
    <View style={styles.container}>
      {/* Skip button */}
      {!isLast && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Main content */}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={[styles.emojiCircle, { backgroundColor: step.color + '15' }]}>
          <Text style={styles.emoji}>{step.emoji}</Text>
        </View>

        <Text style={[styles.title, { color: step.color }]}>{step.title}</Text>
        <Text style={styles.subtitle}>{step.subtitle}</Text>

        <View style={styles.descriptionCard}>
          <Text style={styles.description}>{step.description}</Text>
        </View>
      </Animated.View>

      {/* Progress dots */}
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

      {/* Navigation buttons */}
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

      {/* Step counter */}
      <Text style={styles.stepCounter}>
        {currentStep + 1} of {STEPS.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  skipButton: {
    position: 'absolute',
    top: 56,
    right: 24,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  emojiCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  emoji: {
    fontSize: 56,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  descriptionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    ...shadows.card,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 32,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 4,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  backButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  nextButton: {
    flex: 2,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    ...shadows.button,
  },
  nextButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepCounter: {
    marginTop: 16,
    fontSize: 13,
    color: colors.textMuted,
  },
});
