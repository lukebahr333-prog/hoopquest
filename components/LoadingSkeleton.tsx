/**
 * Loading Skeleton Component
 */
import React, { useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../lib/colors';

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export default function LoadingSkeleton({
  width = '100%',
  height = 20,
  borderRadius = BorderRadius.sm,
  style,
}: LoadingSkeletonProps) {
  const opacity = new Animated.Value(0.3);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

// Pre-built skeleton screens
export function DashboardSkeleton() {
  return (
    <View style={styles.skeletonContainer}>
      <View style={styles.headerRow}>
        <LoadingSkeleton width={48} height={48} borderRadius={24} />
        <View style={styles.headerText}>
          <LoadingSkeleton width={150} height={18} />
          <LoadingSkeleton width={100} height={14} style={{ marginTop: 4 }} />
        </View>
      </View>
      <LoadingSkeleton height={12} style={{ marginTop: Spacing.md }} />
      <LoadingSkeleton height={80} style={{ marginTop: Spacing.lg }} />
      <LoadingSkeleton height={120} style={{ marginTop: Spacing.md }} />
      <LoadingSkeleton height={120} style={{ marginTop: Spacing.md }} />
    </View>
  );
}

export function WorkoutSkeleton() {
  return (
    <View style={styles.skeletonContainer}>
      <LoadingSkeleton width={200} height={24} />
      <LoadingSkeleton height={100} style={{ marginTop: Spacing.md }} />
      <LoadingSkeleton height={100} style={{ marginTop: Spacing.md }} />
      <LoadingSkeleton height={100} style={{ marginTop: Spacing.md }} />
    </View>
  );
}

export function SkillsSkeleton() {
  return (
    <View style={styles.skeletonContainer}>
      <LoadingSkeleton width={180} height={24} />
      <View style={styles.skillsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <LoadingSkeleton key={i} width="47%" height={140} style={{ marginBottom: Spacing.md }} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: Colors.surfaceLight,
  },
  skeletonContainer: {
    padding: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerText: {
    flex: 1,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
});
