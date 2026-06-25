/**
 * Profile Screen - Connected to Backend
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import Avatar from '../../components/Avatar';
import XpBar from '../../components/XpBar';
import StreakIndicator from '../../components/StreakIndicator';
import LevelBadge from '../../components/LevelBadge';
import { DashboardSkeleton } from '../../components/LoadingSkeleton';
import { api, ApiClientError } from '../../lib/api';
import { clearAuth } from '../../lib/auth';
import { User } from '../../lib/types';

const SETTINGS_ITEMS = [
  { icon: '👤', label: 'Edit Profile' },
  { icon: '🔔', label: 'Notifications' },
  { icon: '🎨', label: 'Appearance' },
  { icon: '🔒', label: 'Privacy' },
  { icon: '💎', label: 'Premium Features', premium: true },
  { icon: '❓', label: 'Help & Support' },
];

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    try {
      const profile = await api.getProfile();
      setUser(profile);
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
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    await clearAuth();
    router.replace('/auth/login');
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchProfile} tintColor={Colors.primary} />}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Avatar username={user?.username || 'Player'} size="xl" level={user?.level || 1} showLevel />
          <Text style={styles.username}>{user?.username || 'Player'}</Text>
          <LevelBadge level={user?.level || 1} size="sm" />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user?.xp || 0}</Text>
              <Text style={styles.statLabel}>Total XP</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user?.coins || 0}</Text>
              <Text style={styles.statLabel}>Coins</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user?.streak || 0}</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
        </View>

        {/* XP & Streak */}
        <View style={styles.xpCard}>
          <XpBar xp={user?.xp || 0} level={user?.level || 1} size="md" />
          <View style={styles.divider} />
          <StreakIndicator streak={user?.streak || 0} size="sm" />
        </View>

        {/* Player Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Player Profile</Text>
          <View style={styles.infoCard}>
            {[
              { label: 'Email', value: user?.email || '-' },
              { label: 'Position', value: user?.position || 'Not set' },
              { label: 'Age', value: user?.age ? `${user.age}` : 'Not set' },
              { label: 'Height', value: user?.height || 'Not set' },
              { label: 'Experience', value: user?.experience || 'Not set' },
              { label: 'Goals', value: user?.goals || 'Not set' },
            ].map((item, i) => (
              <View key={i} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Settings</Text>
          {SETTINGS_ITEMS.map((item, i) => (
            <TouchableOpacity key={i} style={[styles.settingRow, item.premium && styles.settingRowPremium]}>
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <Text style={styles.settingLabel}>{item.label}</Text>
              {item.premium && (
                <View style={styles.premiumTag}>
                  <Text style={styles.premiumTagText}>PRO</Text>
                </View>
              )}
              <Text style={styles.settingArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  profileHeader: { alignItems: 'center', paddingVertical: Spacing.xl },
  username: { ...Typography.h2, color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.xs },
  errorText: { ...Typography.caption, color: Colors.error, marginTop: Spacing.sm },
  statsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  statRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  stat: { alignItems: 'center' },
  statValue: { ...Typography.h3, color: Colors.primary },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },
  statDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  xpCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md },
  infoSection: { marginBottom: Spacing.md },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoLabel: { ...Typography.bodySmall, color: Colors.textSecondary },
  infoValue: { ...Typography.bodySmall, color: Colors.text, fontWeight: '500' },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingRowPremium: { borderColor: Colors.premium + '30' },
  settingIcon: { fontSize: 20, marginRight: Spacing.md },
  settingLabel: { ...Typography.body, color: Colors.text, flex: 1 },
  premiumTag: {
    backgroundColor: Colors.premium + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.sm,
  },
  premiumTagText: { ...Typography.caption, color: Colors.premium, fontWeight: '700', fontSize: 10 },
  settingArrow: { fontSize: 24, color: Colors.textTertiary },
  logoutButton: {
    backgroundColor: Colors.error + '10',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.error + '20',
    marginTop: Spacing.sm,
  },
  logoutText: { ...Typography.button, color: Colors.error },
});