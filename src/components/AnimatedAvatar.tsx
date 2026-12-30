import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, Easing, Dimensions, StyleSheet, Platform } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');
const CHAR_W = 100;
const CHAR_H = 160;
const HEAD_SIZE = 64;

type AvatarState = 'walking' | 'standing' | 'peeking' | 'pressing' | 'waving' | 'jumping';

interface Props {
  photoUri: string;
}

export default function AnimatedAvatar({ photoUri }: Props) {
  const posX = useRef(new Animated.Value(SCREEN_W / 2 - CHAR_W / 2)).current;
  const bounceY = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const squishY = useRef(new Animated.Value(1)).current;
  const leftArm = useRef(new Animated.Value(0)).current;
  const rightArm = useRef(new Animated.Value(0)).current;
  const leftLeg = useRef(new Animated.Value(0)).current;
  const rightLeg = useRef(new Animated.Value(0)).current;

  const timeoutRef = useRef<any>(null);

  useEffect(() => {
    doAction('standing');
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);

  const nextAction = () => {
    const actions: AvatarState[] = ['walking', 'standing', 'waving', 'jumping', 'pressing', 'peeking'];
    const weights = [30, 20, 20, 10, 10, 10];
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let picked: AvatarState = 'standing';
    for (let i = 0; i < actions.length; i++) {
      r -= weights[i];
      if (r <= 0) { picked = actions[i]; break; }
    }
    timeoutRef.current = setTimeout(() => doAction(picked), 600 + Math.random() * 1200);
  };

  const doAction = (action: AvatarState) => {
    switch (action) {
      case 'standing': animateStanding(); break;
      case 'walking': animateWalking(); break;
      case 'waving': animateWaving(); break;
      case 'jumping': animateJumping(); break;
      case 'pressing': animatePressing(); break;
      case 'peeking': animatePeeking(); break;
    }
  };

  const resetLimbs = () => {
    leftArm.setValue(0);
    rightArm.setValue(0);
    leftLeg.setValue(0);
    rightLeg.setValue(0);
    tilt.setValue(0);
  };

  const animateStanding = () => {
    resetLimbs();
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, { toValue: -4, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(bounceY, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
      { iterations: 3 }
    ).start(() => nextAction());
  };

  const animateWalking = () => {
    const targetX = Math.random() * (SCREEN_W - CHAR_W - 20) + 10;
    const currentX = (posX as any)._value || SCREEN_W / 2;
    const direction = targetX > currentX ? 1 : -1;
    const distance = Math.abs(targetX - currentX);
    const duration = Math.max(1800, distance * 7);
    const steps = Math.ceil(duration / 350);

    Animated.timing(scaleX, { toValue: direction, duration: 150, useNativeDriver: true }).start();

    // Walking legs
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(leftLeg, { toValue: 1, duration: 175, useNativeDriver: true }),
          Animated.timing(rightLeg, { toValue: -1, duration: 175, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(leftLeg, { toValue: -1, duration: 175, useNativeDriver: true }),
          Animated.timing(rightLeg, { toValue: 1, duration: 175, useNativeDriver: true }),
        ]),
      ]),
      { iterations: steps }
    ).start();

    // Walking arms swing opposite to legs
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(leftArm, { toValue: -1, duration: 175, useNativeDriver: true }),
          Animated.timing(rightArm, { toValue: 1, duration: 175, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(leftArm, { toValue: 1, duration: 175, useNativeDriver: true }),
          Animated.timing(rightArm, { toValue: -1, duration: 175, useNativeDriver: true }),
        ]),
      ]),
      { iterations: steps }
    ).start();

    // Body bounce
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, { toValue: -6, duration: 175, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(bounceY, { toValue: 0, duration: 175, easing: Easing.in(Easing.ease), useNativeDriver: true }),
      ]),
      { iterations: steps }
    ).start();

    // Body tilt while walking
    Animated.loop(
      Animated.sequence([
        Animated.timing(tilt, { toValue: 2, duration: 175, useNativeDriver: true }),
        Animated.timing(tilt, { toValue: -2, duration: 175, useNativeDriver: true }),
      ]),
      { iterations: steps }
    ).start();

    Animated.timing(posX, {
      toValue: targetX,
      duration,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      resetLimbs();
      bounceY.setValue(0);
      nextAction();
    });
  };

  const animateWaving = () => {
    resetLimbs();
    Animated.sequence([
      // Raise right arm
      Animated.timing(rightArm, { toValue: 3, duration: 200, useNativeDriver: true }),
      // Wave back and forth
      ...Array(5).fill(null).flatMap(() => [
        Animated.timing(rightArm, { toValue: 4, duration: 150, useNativeDriver: true }),
        Animated.timing(rightArm, { toValue: 2.5, duration: 150, useNativeDriver: true }),
      ]),
      // Lower arm
      Animated.timing(rightArm, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => nextAction());
  };

  const animateJumping = () => {
    resetLimbs();
    Animated.sequence([
      Animated.timing(squishY, { toValue: 0.88, duration: 150, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(bounceY, { toValue: -50, duration: 350, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(squishY, { toValue: 1.08, duration: 350, useNativeDriver: true }),
        Animated.timing(leftArm, { toValue: 3, duration: 350, useNativeDriver: true }),
        Animated.timing(rightArm, { toValue: 3, duration: 350, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(bounceY, { toValue: 0, duration: 250, easing: Easing.in(Easing.bounce), useNativeDriver: true }),
        Animated.timing(squishY, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(leftArm, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(rightArm, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]),
      Animated.timing(bounceY, { toValue: -18, duration: 180, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.timing(bounceY, { toValue: 0, duration: 160, easing: Easing.in(Easing.bounce), useNativeDriver: true }),
    ]).start(() => nextAction());
  };

  const animatePressing = () => {
    resetLimbs();
    Animated.sequence([
      Animated.timing(scaleX, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(posX, { toValue: SCREEN_W - CHAR_W - 5, duration: 800, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(squishY, { toValue: 0.85, duration: 300, useNativeDriver: true }),
        Animated.timing(posX, { toValue: SCREEN_W - CHAR_W + 10, duration: 300, useNativeDriver: true }),
      ]),
      Animated.delay(1500),
      Animated.parallel([
        Animated.timing(squishY, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(posX, { toValue: SCREEN_W - CHAR_W - 20, duration: 200, useNativeDriver: true }),
      ]),
    ]).start(() => nextAction());
  };

  const animatePeeking = () => {
    resetLimbs();
    const fromLeft = Math.random() > 0.5;
    const hideX = fromLeft ? -CHAR_W : SCREEN_W;
    const peekX = fromLeft ? -CHAR_W / 3 : SCREEN_W - CHAR_W * 0.66;

    Animated.timing(scaleX, { toValue: fromLeft ? 1 : -1, duration: 100, useNativeDriver: true }).start();

    Animated.sequence([
      Animated.timing(posX, { toValue: hideX, duration: 0, useNativeDriver: true }),
      Animated.timing(posX, { toValue: peekX, duration: 400, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(posX, { toValue: hideX, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
      Animated.timing(posX, { toValue: SCREEN_W / 2 - CHAR_W / 2, duration: 0, useNativeDriver: true }),
    ]).start(() => nextAction());
  };

  // Interpolations
  const tiltDeg = tilt.interpolate({ inputRange: [-5, 0, 5], outputRange: ['-5deg', '0deg', '5deg'] });
  const leftArmRot = leftArm.interpolate({ inputRange: [-1, 0, 1, 3, 4], outputRange: ['15deg', '0deg', '-15deg', '-70deg', '-80deg'] });
  const rightArmRot = rightArm.interpolate({ inputRange: [-1, 0, 1, 2.5, 3, 4], outputRange: ['-15deg', '0deg', '15deg', '60deg', '70deg', '80deg'] });
  const leftLegRot = leftLeg.interpolate({ inputRange: [-1, 0, 1], outputRange: ['20deg', '0deg', '-20deg'] });
  const rightLegRot = rightLeg.interpolate({ inputRange: [-1, 0, 1], outputRange: ['-20deg', '0deg', '20deg'] });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateX: posX },
            { translateY: bounceY },
            { scaleY: squishY },
          ],
        },
      ]}
      pointerEvents="none"
    >
      <Animated.View style={[styles.character, { transform: [{ scaleX }, { rotate: tiltDeg }] }]}>

        {/* HEAD */}
        <View style={styles.headWrap}>
          <Image source={{ uri: photoUri }} style={styles.headPhoto} />
        </View>

        {/* BODY */}
        <View style={styles.bodyArea}>

          {/* Left arm */}
          <Animated.View style={[styles.armSocket, styles.armSocketLeft, { transform: [{ rotate: leftArmRot }] }]}>
            <View style={styles.arm}>
              <View style={styles.armSleeve} />
              <View style={styles.hand} />
            </View>
          </Animated.View>

          {/* Right arm */}
          <Animated.View style={[styles.armSocket, styles.armSocketRight, { transform: [{ rotate: rightArmRot }] }]}>
            <View style={styles.arm}>
              <View style={styles.armSleeve} />
              <View style={styles.hand} />
            </View>
          </Animated.View>

          {/* Torso */}
          <View style={styles.torso}>
            {/* Collar / V-neck */}
            <View style={styles.collar} />
            {/* Stethoscope accent */}
            <View style={styles.stethoLine} />
            <View style={styles.stethoEnd} />
            {/* Buttons */}
            <View style={[styles.button, { top: 22 }]} />
            <View style={[styles.button, { top: 34 }]} />
            <View style={[styles.button, { top: 46 }]} />
          </View>

          {/* Legs */}
          <View style={styles.legsRow}>
            <Animated.View style={[styles.legSocket, { transform: [{ rotate: leftLegRot }] }]}>
              <View style={styles.leg} />
              <View style={styles.shoe} />
            </Animated.View>
            <Animated.View style={[styles.legSocket, { transform: [{ rotate: rightLegRot }] }]}>
              <View style={styles.leg} />
              <View style={styles.shoe} />
            </Animated.View>
          </View>
        </View>

        {/* Ground shadow */}
        <View style={styles.shadow} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 55,
    left: 0,
    zIndex: 100,
    width: CHAR_W,
    height: CHAR_H,
  },
  character: {
    alignItems: 'center',
  },

  // HEAD
  headWrap: {
    width: HEAD_SIZE,
    height: HEAD_SIZE,
    borderRadius: HEAD_SIZE / 2,
    zIndex: 10,
    marginBottom: -6,
    borderWidth: 3,
    borderColor: '#7C3AED',
    backgroundColor: '#E8E0F0',
    overflow: 'hidden',
    ...Platform.select({
      web: { boxShadow: '0 3px 12px rgba(124,58,237,0.35)' } as any,
      default: { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
    }),
  },
  headPhoto: {
    width: HEAD_SIZE - 6,
    height: HEAD_SIZE - 6,
    borderRadius: (HEAD_SIZE - 6) / 2,
  },

  // BODY AREA
  bodyArea: {
    alignItems: 'center',
    position: 'relative',
    width: CHAR_W,
  },

  // TORSO
  torso: {
    width: 48,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    overflow: 'hidden',
    ...Platform.select({
      web: { boxShadow: '0 2px 6px rgba(0,0,0,0.08)' } as any,
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
    }),
  },
  collar: {
    width: 20,
    height: 12,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 0,
    borderColor: '#E3F2FD',
    backgroundColor: '#E3F2FD',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    marginTop: 0,
  },
  stethoLine: {
    position: 'absolute',
    top: 6,
    left: 8,
    width: 8,
    height: 20,
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderRadius: 8,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  stethoEnd: {
    position: 'absolute',
    top: 24,
    left: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  button: {
    position: 'absolute',
    left: 21,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#7C3AED',
  },

  // ARMS
  armSocket: {
    position: 'absolute',
    top: 6,
    zIndex: 5,
    width: 16,
    height: 40,
  },
  armSocketLeft: {
    left: 14,
  },
  armSocketRight: {
    right: 14,
  },
  arm: {
    width: 16,
    height: 36,
    alignItems: 'center',
  },
  armSleeve: {
    width: 14,
    height: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  hand: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FDBCB4',
    marginTop: -2,
    borderWidth: 1,
    borderColor: '#F5A898',
  },

  // LEGS
  legsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: -2,
  },
  legSocket: {
    width: 16,
    alignItems: 'center',
  },
  leg: {
    width: 14,
    height: 20,
    backgroundColor: '#3949AB',
    borderRadius: 7,
  },
  shoe: {
    width: 18,
    height: 10,
    backgroundColor: '#263238',
    borderRadius: 5,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    marginTop: -2,
  },

  // SHADOW
  shadow: {
    width: 40,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.06)',
    marginTop: 2,
  },
});
