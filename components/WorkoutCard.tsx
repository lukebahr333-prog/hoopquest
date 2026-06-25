/**
 * Workout Display Card
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';

interface WorkoutCardProps {
  title: string;
  duration: number;
  difficulty: string;
  focusAreas: string[];
  drillCount: number;
  onPress?: () => void;
  completed?: boolean;
  xpReward?: number;
  coinReward?: number;
}

export default function WorkoutCard({
  title,
  duration,
  difficulty,
  focusAreas,
  drillCount,
  onPress,
  completed = false,
  xpReward,
  coinReward,
}: WorkoutCardProps) {
  const difficultyColor =
    difficulty === 'beginner'
      ? Colors.success
      : difficulty === 'intermediate'
      ? Colors.warning
      : difficulty === 'advanced'
      ? Colors.error
      : Colors.premium;

  return (
    <TouchableOpacity
      style={[styles.card, completed && styles.completed]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {completed && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>✓</Text>
            </View>
          )}
        </View>
        <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor + '20' }]}>
          <Text style={[styles.difficultyText, { color: difficultyColor }]}>
            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>⏱</Text>
          <Text style={styles.metaText}>{duration} min</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaIcon}>🏀</Text>
          <Text style={styles.metaText}>{drillCount} drills</Text>
        </View>
      </View>

      <View style={styles.focusRow}>
        {focusAreas.map((area, index) => (
          <View key={index} style={styles.focusChip}>
            <Text style={styles.focusText}>{area}</Text>
          </View>
        ))}
      </View>

      {(xpReward !== undefined || coinReward !== undefined) && (
        <View style={styles.rewardRow}>
          {xpReward !== undefined && (
            <View style={styles.rewardItem}>
              <Text style={styles.rewardIcon}>⭐</Text>
              <Text style={styles.xpRewardText}>+{xpReward} XP</Text>
            </View>
          )}
          {coinReward !== undefined && (
            <View style={styles.rewardItem}>
              <Text style={styles.rewardIcon}>🪙</Text>
              <Text style={styles.coinRewardText}>+{coinReward}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  completed: {
    borderColor: Colors.success + '40',
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h4,
    color: Colors.text,
    flex: 1,
  },
  completedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  difficultyText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaIcon: {
    fontSize: 14,
  },
  metaText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  focusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  focusChip: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  focusText: {
    ...Typography.caption,
    color: Colors.accent,
  },
  rewardRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardIcon: {
    fontSize: 14,
  },
  xpRewardText: {
    ...Typography.xpValue,
    color: Colors.xp,
  },
  coinRewardText: {
    ...Typography.xpValue,
    color: Colors.coin,
  },
});
