/**
 * Streak Indicator Component
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';

interface StreakIndicatorProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function StreakIndicator({
  streak,
  size = 'md',
  showLabel = true,
}: StreakIndicatorProps) {
  const fireSize = size === 'sm' ? 20 : size === 'lg' ? 40 : 28;
  const textSize = size === 'sm' ? 16 : size === 'lg' ? 32 : 22;

  const isActive = streak > 0;

  return (
    <View style={[styles.container, size === 'lg' && styles.containerLg]}>
      <Text style={[styles.fire, { fontSize: fireSize }]}>
        {isActive ? '🔥' : '🔥'}
      </Text>
      <View style={styles.textContainer}>
        <Text
          style={[
            styles.count,
            { fontSize: textSize },
            isActive && styles.activeText,
            !isActive && styles.inactiveText,
          ]}
        >
          {streak}
        </Text>
        {showLabel && (
          <Text style={[styles.label, size === 'sm' && styles.labelSm]}>
            {isActive ? 'day streak' : 'no streak'}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  containerLg: {
    gap: Spacing.md,
  },
  fire: {},
  textContainer: {
    flexDirection: 'column',
  },
  count: {
    fontWeight: '700',
    color: Colors.text,
    lineHeight: undefined,
  },
  activeText: {
    color: Colors.streakActive,
  },
  inactiveText: {
    color: Colors.textTertiary,
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  labelSm: {
    fontSize: 10,
  },
});
