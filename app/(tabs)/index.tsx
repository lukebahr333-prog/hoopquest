/**
 * Dashboard Screen - Connected to Backend
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import XpBar from '../../components/XpBar';
import Avatar from '../../components/Avatar';
import StreakIndicator from '../../components/StreakIndicator';
import WorkoutCard from '../../components/WorkoutCard';
import LevelBadge from '../../components/LevelBadge';
import { DashboardSkeleton } from '../../components/LoadingSkeleton';
import { api, ApiClientError } from '../../lib/api';
import { User, Workout, getLevelTitle } from '../../lib/types';

export default function DashboardScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [todayWorkout, setTodayWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [profile, workout] = await Promise.all([
        api.getProfile(),
        api.getTodayWorkout().catch(() => null),
      ]);
      setUser(profile);
      if (workout) setTodayWorkout(workout);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar username={user?.username || 'Player'} size="lg" level={user?.level || 1} showLevel />
            <View style={styles.headerText}>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.username}>{user?.username || 'Player'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.coinBadge}>
            <Text style={styles.coinIcon}>🪙</Text>
            <Text style={styles.coinText}>{user?.coins || 0}</Text>
          </TouchableOpacity>
        </View>

        {/* Error banner */}
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={onRefresh}>
              <Text style={styles.retryText}>Tap to retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Level & XP */}
        <View style={styles.levelSection}>
          <LevelBadge level={user?.level || 1} size="md" />
          <View style={styles.xpContainer}>
            <XpBar xp={user?.xp || 0} level={user?.level || 1} size="md" />
          </View>
        </View>

        {/* Streak */}
        <View style={styles.streakSection}>
          <StreakIndicator streak={user?.streak || 0} size="md" />
          <TouchableOpacity style={styles.premiumButton}>
            <Text style={styles.premiumText}>✨ Go Premium</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Workout */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Workout</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>Generate New</Text>
          </TouchableOpacity>
        </View>

        {todayWorkout ? (
          <WorkoutCard
            title={todayWorkout.title || 'Daily Workout'}
            duration={30}
            difficulty="intermediate"
            focusAreas={['General']}
            drillCount={todayWorkout.drill_ids?.length || 3}
            xpReward={todayWorkout.xp_earned || 100}
            coinReward={todayWorkout.coins_earned || 25}
            onPress={() => {}}
          />
        ) : (
          <TouchableOpacity style={styles.emptyWorkout}>
            <Text style={styles.emptyWorkoutIcon}>🏀</Text>
            <Text style={styles.emptyWorkoutText}>Generate your first workout</Text>
            <Text style={styles.emptyWorkoutSub}>AI creates personalized plans for your level</Text>
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>🎯</Text>
            <Text style={styles.actionText}>Daily Challenge</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>My Progress</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>🤖</Text>
            <Text style={styles.actionText}>AI Coach</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <Text style={styles.actionIcon}>📍</Text>
            <Text style={styles.actionText}>Pick-up Games</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  headerText: { gap: 2 },
  greeting: { ...Typography.bodySmall, color: Colors.textSecondary },
  username: { ...Typography.h3, color: Colors.text },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.xp + '15',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  coinIcon: { fontSize: 16 },
  coinText: { ...Typography.label, color: Colors.xp },
  errorBanner: {
    backgroundColor: Colors.error + '10',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  errorText: { ...Typography.bodySmall, color: Colors.error },
  retryText: { ...Typography.caption, color: Colors.primary, marginTop: 4, fontWeight: '600' },
  levelSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  xpContainer: { flex: 1 },
  streakSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  premiumButton: {
    backgroundColor: Colors.premium + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  premiumText: { ...Typography.label, color: Colors.premium, fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionTitle: { ...Typography.h4, color: Colors.text },
  seeAllText: { ...Typography.bodySmall, color: Colors.primary, fontWeight: '600' },
  emptyWorkout: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  emptyWorkoutIcon: { fontSize: 40, marginBottom: Spacing.sm },
  emptyWorkoutText: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.xs },
  emptyWorkoutSub: { ...Typography.bodySmall, color: Colors.textSecondary, textAlign: 'center' },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  actionCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionIcon: { fontSize: 28, marginBottom: Spacing.xs },
  actionText: { ...Typography.caption, color: Colors.text, fontWeight: '600' },
});
