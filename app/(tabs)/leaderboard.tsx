/**
 * Leaderboard Screen - Connected to live API
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import Avatar from '../../components/Avatar';
import { api, ApiClientError } from '../../lib/api';

interface LeaderEntry {
  rank: number;
  username: string;
  level: number;
  xp: number;
  avatar?: string | null;
  user_id?: string;
}

export default function LeaderboardScreen() {
  const [entries, setEntries] = useState<LeaderEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'global' | 'friends'>('global');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState('');

  const fetchLeaderboard = async () => {
    try {
      const [data, profile] = await Promise.all([
        api.getLeaderboard(activeTab),
        api.getProfile().catch(() => null),
      ]);
      if (profile) setCurrentUser(profile.username || '');
      // Assign ranks
      const ranked = (data || []).map((entry: any, i: number) => ({
        rank: i + 1,
        username: entry.username || 'Player',
        level: entry.level || 1,
        xp: entry.xp || 0,
        avatar: entry.avatar || null,
        user_id: entry.user_id,
      }));
      setEntries(ranked);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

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
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLeaderboard(); }} tintColor={Colors.primary} />}
      >
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.subtitle}>Compete with players worldwide</Text>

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

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={styles.loader} />
        ) : entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🏆</Text>
            <Text style={styles.emptyText}>No players yet</Text>
            <Text style={styles.emptySub}>Complete workouts to get on the board!</Text>
          </View>
        ) : (
          entries.map((entry) => {
            const isMe = entry.username === currentUser;
            const rankIcon = getRankIcon(entry.rank);
            return (
              <View
                key={`${entry.rank}-${entry.username}`}
                style={[styles.entryRow, isMe && styles.entryMe, rankIcon && getRankStyle(entry.rank)]}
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
                    {entry.username}{isMe ? ' (You)' : ''}
                  </Text>
                  <Text style={styles.entryLevel}>Level {entry.level}</Text>
                </View>
                <Text style={styles.entryXp}>{entry.xp.toLocaleString()} XP</Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  loader: { marginTop: Spacing.xl },
  emptyState: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.xs },
  emptySub: { ...Typography.bodySmall, color: Colors.textSecondary, textAlign: 'center' },
  tabRow: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.full, padding: 3, marginBottom: Spacing.md },
  tab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: BorderRadius.full },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.label, color: Colors.textSecondary },
  tabTextActive: { color: Colors.textOnPrimary },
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
  entryMe: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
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