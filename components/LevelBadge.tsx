/**
 * Level Badge Component
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';
import { getLevelTitle, LevelTitle } from '../lib/types';

interface LevelBadgeProps {
  level: number;
  size?: 'sm' | 'md' | 'lg';
  showTitle?: boolean;
  prestige?: number;
}

export default function LevelBadge({
  level,
  size = 'md',
  showTitle = true,
  prestige,
}: LevelBadgeProps) {
  const title = getLevelTitle(level);

  const getLevelColor = (title: LevelTitle) => {
    switch (title) {
      case 'Rookie': return Colors.levelRookie;
      case 'Starter': return Colors.levelStarter;
      case 'Varsity': return Colors.levelVarsity;
      case 'All-Star': return Colors.levelAllStar;
      case 'MVP': return Colors.levelMVP;
    }
  };

  const levelColor = getLevelColor(title);
  const isCompact = size === 'sm';

  return (
    <View style={[styles.container, isCompact && styles.compact]}>
      <View style={[styles.badge, { backgroundColor: levelColor + '20', borderColor: levelColor }]}>
        <Text style={[styles.levelNumber, { color: levelColor }, isCompact && styles.levelNumberSm]}>
          {level}
        </Text>
      </View>
      {showTitle && (
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: levelColor }, isCompact && styles.titleSm]}>
            {title}
          </Text>
          {prestige && prestige > 0 ? (
            <Text style={styles.prestigeText}>
              ⭐ Prestige {prestige}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  compact: {
    gap: Spacing.xs,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    ...Shadows.sm,
  },
  levelNumber: {
    fontSize: 18,
    fontWeight: '800',
  },
  levelNumberSm: {
    fontSize: 14,
  },
  titleContainer: {
    flexDirection: 'column',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  titleSm: {
    fontSize: 12,
  },
  prestigeText: {
    ...Typography.caption,
    color: Colors.premium,
    fontWeight: '600',
  },
});
