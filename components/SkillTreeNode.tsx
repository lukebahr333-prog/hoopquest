/**
 * Skill Tree Node Component
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';
import { SkillTreeNode } from '../lib/types';

interface SkillTreeNodeProps {
  node: SkillTreeNode;
  unlocked: boolean;
  canUnlock: boolean;
  onPress?: () => void;
  locked?: boolean;
}

export default function SkillTreeNodeComponent({
  node,
  unlocked,
  canUnlock,
  onPress,
}: SkillTreeNodeProps) {
  const isLocked = !unlocked && !canUnlock;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        unlocked && styles.unlocked,
        canUnlock && !unlocked && styles.available,
        isLocked && styles.locked,
      ]}
      onPress={onPress}
      disabled={isLocked}
      activeOpacity={0.7}
    >
      {/* Node connector line (bottom) */}
      <View style={styles.connector} />

      {/* Icon circle */}
      <View
        style={[
          styles.iconCircle,
          unlocked && styles.iconUnlocked,
          canUnlock && !unlocked && styles.iconAvailable,
          isLocked && styles.iconLocked,
        ]}
      >
        <Text style={styles.icon}>
          {unlocked ? '✓' : canUnlock ? node.icon || '🔓' : '🔒'}
        </Text>
      </View>

      {/* Node info */}
      <Text style={[styles.name, isLocked && styles.nameLocked]} numberOfLines={2}>
        {node.name}
      </Text>

      {unlocked && (
        <View style={styles.unlockedBadge}>
          <Text style={styles.unlockedText}>Unlocked</Text>
        </View>
      )}

      {canUnlock && !unlocked && (
        <View style={styles.costRow}>
          <Text style={styles.costText}>
            {node.xp_cost > 0 && `${node.xp_cost} XP`}
            {node.xp_cost > 0 && node.coin_cost > 0 && ' · '}
            {node.coin_cost > 0 && `${node.coin_cost} 🪙`}
          </Text>
        </View>
      )}

      {/* Tier indicator */}
      <View style={styles.tierBadge}>
        <Text style={styles.tierText}>Tier {node.tier}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    width: 110,
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  unlocked: {
    borderColor: Colors.success,
    backgroundColor: Colors.surface,
  },
  available: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  locked: {
    opacity: 0.5,
  },
  connector: {
    position: 'absolute',
    bottom: -Spacing.md,
    width: 2,
    height: Spacing.md,
    backgroundColor: Colors.border,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  iconUnlocked: {
    backgroundColor: Colors.success + '20',
  },
  iconAvailable: {
    backgroundColor: Colors.primary + '20',
  },
  iconLocked: {
    backgroundColor: Colors.surfaceLight,
  },
  icon: {
    fontSize: 20,
  },
  name: {
    ...Typography.caption,
    color: Colors.text,
    textAlign: 'center',
    fontWeight: '600',
  },
  nameLocked: {
    color: Colors.textTertiary,
  },
  unlockedBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: Spacing.xs,
    paddingVertical: 1,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xs,
  },
  unlockedText: {
    ...Typography.caption,
    color: Colors.success,
    fontSize: 10,
    fontWeight: '600',
  },
  costRow: {
    marginTop: Spacing.xs,
  },
  costText: {
    ...Typography.caption,
    color: Colors.primary,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  tierBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: BorderRadius.sm,
  },
  tierText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontSize: 9,
    fontWeight: '600',
  },
});
