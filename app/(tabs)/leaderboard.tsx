/**
 * Leaderboard Screen
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import Avatar from '../../components/Avatar';

const MOCK_LEADERBOARD = [
  { rank: 1, username: 'HoopsKing', level: 42, xp: 8450, avatar: null },
  { rank: 2, username: 'BallIsLife', level: 38, xp: 7600, avatar: null },
  { rank: 3, username: 'SwishMaster', level: 35, xp: 7100, avatar: null },
  { rank: 4, username: 'DimeDropper', level: 31, xp: 6200, avatar: null },
  { rank: 5, username: 'PickNRollPro', level: 28, xp: 5600, avatar: null },
  { rank: 6, username: 'CourtVision', level: 25, xp: 5100, avatar: null },
  { rank: 7, username: 'BallHandler23', level: 7, xp: 450, avatar: null }, // Current user
  { rank: 8, username: 'DefenseFirst', level: 22, xp: 4400, avatar: null },
  { rank: 9, username: 'PostUpPlayer', level: 19, xp: 3800, avatar: null },
  { rank: 10, username: 'RookieRising', level: 15, xp: 3000, avatar: null },
];

type TabType = 'global' | 'friends';

export default function LeaderboardScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('global');
  const currentUser = 'BallHandler23';

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { backgroundColor: '#FFD70020', borderColor: '#FFD700' };
    if (rank === 2) return { backgroundColor: '#C0C0C020', borderColor: '#C0C0C0' };
    if (rank === 3) return { backgroundColor: '#CD7F3220', borderColor: '#CD7F32' };
    return {};
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>Compete with players worldwide</Text>

        {/* Tab Toggle */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'global' && styles.tabActive]}
            onPress={() => setActiveTab('global')}
          >
            <Text style={[styles.tabText, activeTab === 'global' && styles.tabTextActive]}>Global</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'friends' && styles.tabActive]}
            onPress={() => setActiveTab('friends')}
          >
            <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>Friends</Text>
          </TouchableOpacity>
        </View>

        {/* Season Info */}
        <View style={styles.seasonCard}>
          <Text style={styles.seasonTitle}>Season 1: Summer Slam</Text>
          <Text style={styles.seasonSubtitle}>12 days remaining</Text>
          <View style={styles.seasonProgress}>
            <View style={styles.seasonProgressFill} />
          </View>
        </View>

        {/* Leaderboard List */}
        {MOCK_LEADERBOARD.map((entry) => {
          const isMe = entry.username === currentUser;
          const rankIcon = getRankIcon(entry.rank);

          return (
            <View
              key={entry.rank}
              style={[
                styles.entryRow,
                isMe && styles.entryMe,
                rankIcon && getRankStyle(entry.rank),
              ]}
            >
              <View style={styles.rankContainer}>
                {rankIcon ? (
                  <Text style={styles.rankMedal}>{rankIcon}</Text>
                ) : (
                  <Text style={[styles.rankText, isMe && styles.rankTextMe]}>#{entry.rank}</Text>
                )}
              </View>
              <Avatar username={entry.username} size="sm" level={entry.level} showLevel />
              <View style={styles.entryInfo}>
                <Text style={[styles.entryName, isMe && styles.entryNameMe]}>
                  {entry.username}
                  {isMe && ' (You)'}
                </Text>
                <Text style={styles.entryLevel}>Level {entry.level}</Text>
              </View>
              <Text style={styles.entryXp}>{entry.xp.toLocaleString()} XP</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    padding: 3,
    marginBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.label, color: Colors.textSecondary },
  tabTextActive: { color: Colors.textOnPrimary },
  seasonCard: {
    backgroundColor: Colors.primary + '10',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  seasonTitle: { ...Typography.h4, color: Colors.primary },
  seasonSubtitle: { ...Typography.caption, color: Colors.textSecondary, marginBottom: Spacing.sm },
  seasonProgress: { height: 4, backgroundColor: Colors.surfaceLight, borderRadius: 2 },
  seasonProgressFill: { width: '60%', height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  entryMe: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '08',
  },
  rankContainer: { width: 36, alignItems: 'center' },
  rankMedal: { fontSize: 24 },
  rankText: { ...Typography.h4, color: Colors.textSecondary },
  rankTextMe: { color: Colors.primary },
  entryInfo: { flex: 1 },
  entryName: { ...Typography.label, color: Colors.text },
  entryNameMe: { color: Colors.primary },
  entryLevel: { ...Typography.caption, color: Colors.textSecondary },
  entryXp: { ...Typography.label, color: Colors.xp },
});
