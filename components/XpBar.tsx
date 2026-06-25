/**
 * Animated XP Progress Bar
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Colors, BorderRadius, Spacing, Typography } from '../lib/colors';
import { getLevelTitle, getLevelProgress } from '../lib/types';

interface XpBarProps {
  xp: number;
  level: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animate?: boolean;
}

export default function XpBar({ xp, level, size = 'md', showLabel = true, animate = true }: XpBarProps) {
  const progress = getLevelProgress(xp, level);
  const animatedProgress = useSharedValue(0);

  const title = getLevelTitle(level);
  const xpForNext = (level + 1) * 100;

  const height = size === 'sm' ? 6 : size === 'lg' ? 16 : 10;

  useEffect(() => {
    if (animate) {
      animatedProgress.value = withSequence(
        withSpring(0, { duration: 100 }),
        withSpring(progress, {
          damping: 15,
          stiffness: 100,
        })
      );
    } else {
      animatedProgress.value = progress;
    }
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      {showLabel && (
        <View style={styles.labelRow}>
          <Text style={styles.levelTitle}>
            Level {level} · {title}
          </Text>
          <Text style={styles.xpText}>
            {xp}/{xpForNext} XP
          </Text>
        </View>
      )}
      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.fill,
            { height },
            animatedStyle,
          ]}
        />
        {size === 'lg' && (
          <View style={styles.glowOverlay} />
        )}
      </View>
      {showLabel && size === 'lg' && (
        <Text style={styles.progressPercent}>
          {Math.round(progress * 100)}% to next level
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  levelTitle: {
    ...Typography.label,
    color: Colors.text,
  },
  xpText: {
    ...Typography.caption,
    color: Colors.xp,
    fontWeight: '600',
  },
  track: {
    width: '100%',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    backgroundColor: Colors.xp,
    borderRadius: BorderRadius.full,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  glowOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 20,
    backgroundColor: 'rgba(255, 215, 0, 0.3)',
    borderTopRightRadius: BorderRadius.full,
    borderBottomRightRadius: BorderRadius.full,
  },
  progressPercent: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
});
