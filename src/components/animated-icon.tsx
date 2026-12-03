
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppTheme } from '@/Context/ThemeContext';

const DURATION = 3000;

export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);
  const { colors } = useAppTheme();

  if (!visible) return null;

  const splashKeyframe = new Keyframe({
    0: {
      opacity: 1,
      transform: [{ scale: 1 }],
    },
    20: {
      opacity: 1,
    },
    75: {
      opacity: 0,
      easing: Easing.out(Easing.ease),
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1 }],
    },
  });

  const splashContent = (
    <View style={styles.splashContent}>
      <Text style={[styles.appName, { color: colors.text }]}>
        SafeScan
      </Text>

      <View
        style={[
          styles.accentLine,
          { backgroundColor: colors.primary },
        ]}
      />

      <Text style={[styles.tagline, { color: colors.text }]}>
        Your Digital Safety Companion
      </Text>
    </View>
  );

  return animate ? (
    <Animated.View
      entering={splashKeyframe.duration(DURATION).withCallback((finished) => {
        'worklet';
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={[
        styles.splashOverlay,
        { backgroundColor: colors.background },
      ]}
    >
      {splashContent}
    </Animated.View>
  ) : (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          setAnimate(true);
        });
      }}
      style={[
        styles.splashOverlay,
        { backgroundColor: colors.background },
      ]}
    >
      {splashContent}
    </View>
  );
}

const styles = StyleSheet.create({
  splashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  splashContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  accentLine: {
    width: 55,
    height: 4,
    borderRadius: 10,
    marginTop: 14,
    marginBottom: 14,
  },
  tagline: {
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
