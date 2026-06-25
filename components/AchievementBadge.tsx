/**
 * Achievement Badge Component
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';

interface AchievementBadgeProps {
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export default function AchievementBadge({
  name,
  description,
  icon,
  unlocked,
  unlockedAt,
}: AchievementBadgeProps) {
  return (
    <View style={[styles.container, !unlocked && styles.locked]}>
      <View style={[styles.iconContainer, unlocked && styles.iconUnlocked, !unlocked && styles.iconLocked]}>
        <Text style={[styles.icon, !unlocked && styles.iconGrayscale]}>
          {icon}
        </Text>
        {!unlocked && (
          <View style={styles.lockOverlay}>
            <Text style={styles.lockIcon}>🔒</Text>
          </View>
        )}
      </View>
      <Text style={[styles.name, !unlocked && styles.nameLocked]}>{name}</Text>
      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>
      {unlocked && unlockedAt && (
        <Text style={styles.dateText}>
          {new Date(unlockedAt).toLocaleDateString()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    width: '47%',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  locked: {
    opacity: 0.6,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    position: 'relative',
  },
  iconUnlocked: {
    backgroundColor: Colors.primary + '20',
  },
  iconLocked: {
    backgroundColor: Colors.surfaceLight,
  },
  icon: {
    fontSize: 28,
  },
  iconGrayscale: {
    opacity: 0.4,
  },
  lockOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: {
    fontSize: 12,
  },
  name: {
    ...Typography.label,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  nameLocked: {
    color: Colors.textTertiary,
  },
  description: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  dateText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    fontSize: 10,
    marginTop: Spacing.xs,
  },
});
