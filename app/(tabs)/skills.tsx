/**
 * Skills Screen - Skill Trees connected to live API
 * Shows real skill trees with unlock flow + achievements
 */
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import { api, ApiClientError } from '../../lib/api';
import { getLevelTitle } from '../../lib/types';
import { SkillsSkeleton } from '../../components/LoadingSkeleton';

interface SkillNode {
  id: string;
  name: string;
  description: string;
  xp_cost: number;
  prerequisites: string[];
}

interface SkillTree {
  category: string;
  nodes: SkillNode[];
  level: number;
  xp: number;
  nodes_unlocked: string[];
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  xp_reward: number;
  coins_reward: number;
  unlocked: boolean;
  unlocked_at: string | null;
}

const CATEGORY_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  shooting: { label: 'Shooting', icon: '🎯', color: '#FF6B00' },
  handling: { label: 'Ball Handling', icon: '🏀', color: '#4CAF50' },
  finishing: { label: 'Finishing', icon: '🔥', color: '#FF3B30' },
  defense: { label: 'Defense', icon: '🛡️', color: '#007AFF' },
  athleticism: { label: 'Athleticism', icon: '⚡', color: '#FFD700' },
  iq: { label: 'Basketball IQ', icon: '🧠', color: '#9C27B0' },
};

export default function SkillsScreen() {
  const [skillTrees, setSkillTrees] = useState<SkillTree[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('shooting');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [unlockingNode, setUnlockingNode] = useState<string | null>(null);
  const [showAchievements, setShowAchievements] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [trees, achs] = await Promise.all([
        api.getSkillTrees(),
        api.getAchievements(),
      ]);
      setSkillTrees(trees);
      setAchievements(achs);
      if (!selectedCategory && trees.length > 0) {
        setSelectedCategory(trees[0].category);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load skill trees');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => { fetchData(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const currentTree = skillTrees.find(t => t.category === selectedCategory);
  const categoryKeys = Object.keys(CATEGORY_CONFIG);
  const unlockedCount = currentTree?.nodes_unlocked?.length || 0;
  const totalCount = currentTree?.nodes?.length || 0;

  const canUnlockNode = (node: SkillNode) => {
    if (!currentTree) return false;
    if (currentTree.nodes_unlocked.includes(node.id)) return false;
    const prereqsMet = node.prerequisites.every(p => currentTree.nodes_unlocked.includes(p));
    return prereqsMet;
  };

  const handleUnlock = async (nodeId: string) => {
    setUnlockingNode(nodeId);
    try {
      const result = await api.unlockSkillNode(selectedCategory, nodeId);
      // Refresh skill trees after unlock
      const trees = await api.getSkillTrees();
      setSkillTrees(trees);
      Alert.alert('✅ Node Unlocked!', 'Your skill tree has been updated.');
    } catch (err) {
      Alert.alert(
        'Cannot Unlock',
        err instanceof ApiClientError ? err.message : 'An error occurred'
      );
    } finally {
      setUnlockingNode(null);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <SkillsSkeleton />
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
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Skill Trees</Text>
            <Text style={styles.subtitle}>Unlock new abilities and grow your game</Text>
          </View>
          <TouchableOpacity style={styles.achButton} onPress={() => setShowAchievements(true)}>
            <Text style={styles.achIcon}>🏆</Text>
            <Text style={styles.achCount}>{achievements.filter(a => a.unlocked).length}/{achievements.length}</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Category Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {skillTrees.map((tree) => {
            const cfg = CATEGORY_CONFIG[tree.category] || { label: tree.category, icon: '📋', color: Colors.primary };
            const progress = tree.nodes.length > 0 ? (tree.nodes_unlocked?.length || 0) / tree.nodes.length : 0;
            const isSelected = tree.category === selectedCategory;
            return (
              <TouchableOpacity
                key={tree.category}
                style={[styles.catCard, isSelected && { borderColor: cfg.color, backgroundColor: cfg.color + '15' }]}
                onPress={() => setSelectedCategory(tree.category)}
              >
                <Text style={styles.catIcon}>{cfg.icon}</Text>
                <Text style={[styles.catLabel, isSelected && { color: cfg.color }]} numberOfLines={1}>
                  {cfg.label}
                </Text>
                <View style={styles.catProgressBg}>
                  <View style={[styles.catProgressFill, { width: `${progress * 100}%`, backgroundColor: cfg.color }]} />
                </View>
                <Text style={styles.catLevel}>Lv.{tree.level}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Selected Category Header */}
        {currentTree && (
          <>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryIcon}>{CATEGORY_CONFIG[currentTree.category]?.icon || '📋'}</Text>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryTitle}>{CATEGORY_CONFIG[currentTree.category]?.label || currentTree.category}</Text>
                <Text style={styles.categoryProgress}>
                  {unlockedCount}/{totalCount} nodes · Level {currentTree.level} · {currentTree.xp} XP
                </Text>
              </View>
            </View>

            {/* Skill Nodes */}
            <View style={styles.nodesSection}>
              {currentTree.nodes.map((node) => {
                const isUnlocked = currentTree.nodes_unlocked.includes(node.id);
                const canUnlock = canUnlockNode(node);
                const isLocked = !isUnlocked && !canUnlock;

                return (
                  <TouchableOpacity
                    key={node.id}
                    style={[
                      styles.nodeCard,
                      isUnlocked && styles.nodeUnlocked,
                      canUnlock && !isUnlocked && styles.nodeAvailable,
                      isLocked && styles.nodeLocked,
                    ]}
                    onPress={() => {
                      if (canUnlock && !isUnlocked) {
                        handleUnlock(node.id);
                      }
                    }}
                    disabled={isLocked || unlockingNode === node.id}
                  >
                    <View style={styles.nodeHeader}>
                      <View style={[styles.nodeIconCircle, isUnlocked && { backgroundColor: Colors.success + '25' }, canUnlock && !isUnlocked && { backgroundColor: Colors.primary + '25' }]}>
                        <Text style={styles.nodeIcon}>
                          {isUnlocked ? '✓' : canUnlock ? '🔓' : '🔒'}
                        </Text>
                      </View>
                      {unlockingNode === node.id && (
                        <ActivityIndicator size="small" color={Colors.primary} style={styles.nodeSpinner} />
                      )}
                    </View>
                    <Text style={[styles.nodeName, isLocked && styles.nodeNameLocked]}>{node.name}</Text>
                    <Text style={styles.nodeDesc} numberOfLines={2}>{node.description}</Text>
                    {canUnlock && !isUnlocked && (
                      <View style={styles.nodeCost}>
                        <Text style={styles.nodeCostText}>{node.xp_cost} 🪙</Text>
                        <Text style={styles.nodeCostLabel}>Tap to unlock</Text>
                      </View>
                    )}
                    {isUnlocked && (
                      <View style={styles.nodeUnlockedBadge}>
                        <Text style={styles.nodeUnlockedText}>Unlocked</Text>
                      </View>
                    )}
                    {isLocked && (
                      <Text style={styles.nodePrereq}>Requires: {node.prerequisites.join(', ') || 'N/A'}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Stats Card */}
            <View style={styles.statsCard}>
              <Text style={styles.statsTitle}>Category Stats</Text>
              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{unlockedCount}</Text>
                  <Text style={styles.statLabel}>Unlocked</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{totalCount - unlockedCount}</Text>
                  <Text style={styles.statLabel}>Remaining</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{currentTree.xp} XP</Text>
                  <Text style={styles.statLabel}>Invested</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Achievements Modal */}
      <Modal visible={showAchievements} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🏆 Achievements</Text>
              <TouchableOpacity onPress={() => setShowAchievements(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.achList}>
              {achievements.map((ach) => (
                <View key={ach.id} style={[styles.achCard, !ach.unlocked && styles.achCardLocked]}>
                  <View style={[styles.achIconWrap, ach.unlocked ? { backgroundColor: Colors.primary + '20' } : { backgroundColor: Colors.surfaceLight }]}>
                    <Text style={styles.achEmoji}>{ach.unlocked ? '🏆' : '🔒'}</Text>
                  </View>
                  <View style={styles.achInfo}>
                    <Text style={styles.achName}>{ach.name}</Text>
                    <Text style={styles.achDesc}>{ach.description}</Text>
                    <Text style={styles.achReward}>+{ach.xp_reward} XP · +{ach.coins_reward} 🪙</Text>
                  </View>
                  {ach.unlocked && <Text style={styles.achCheck}>✓</Text>}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary },
  achButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, gap: 4 },
  achIcon: { fontSize: 16 },
  achCount: { ...Typography.caption, color: Colors.primary, fontWeight: '600' },
  errorBanner: { backgroundColor: Colors.error + '10', borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md },
  errorText: { ...Typography.bodySmall, color: Colors.error, textAlign: 'center' },
  catRow: { marginBottom: Spacing.md },
  catCard: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginRight: Spacing.sm, width: 90, borderWidth: 1, borderColor: Colors.border },
  catIcon: { fontSize: 24, marginBottom: 4 },
  catLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
  catProgressBg: { width: '100%', height: 3, backgroundColor: Colors.surfaceLight, borderRadius: 2, marginTop: 4 },
  catProgressFill: { height: '100%', borderRadius: 2 },
  catLevel: { ...Typography.caption, color: Colors.textTertiary, fontSize: 10, marginTop: 2 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  categoryIcon: { fontSize: 32 },
  categoryInfo: { flex: 1 },
  categoryTitle: { ...Typography.h4, color: Colors.text },
  categoryProgress: { ...Typography.caption, color: Colors.textSecondary },
  nodesSection: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: Spacing.md },
  nodeCard: { width: '48%', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  nodeUnlocked: { borderColor: Colors.success + '50', backgroundColor: Colors.success + '08' },
  nodeAvailable: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  nodeLocked: { opacity: 0.5 },
  nodeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm, position: 'relative' },
  nodeIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  nodeIcon: { fontSize: 20 },
  nodeSpinner: { position: 'absolute', right: -10 },
  nodeName: { ...Typography.label, color: Colors.text, textAlign: 'center', marginBottom: 4 },
  nodeNameLocked: { color: Colors.textTertiary },
  nodeDesc: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.sm },
  nodeCost: { alignItems: 'center' },
  nodeCostText: { ...Typography.label, color: Colors.primary },
  nodeCostLabel: { ...Typography.caption, color: Colors.textTertiary, fontSize: 10 },
  nodeUnlockedBadge: { backgroundColor: Colors.success + '20', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full, alignSelf: 'center' },
  nodeUnlockedText: { ...Typography.caption, color: Colors.success, fontWeight: '600' },
  nodePrereq: { ...Typography.caption, color: Colors.textTertiary, fontSize: 10, textAlign: 'center' },
  statsCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  statsTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  stat: { alignItems: 'center' },
  statValue: { ...Typography.h3, color: Colors.primary },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },
  statDivider: { width: 1, height: 30, backgroundColor: Colors.border },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, maxHeight: '80%', paddingBottom: Spacing.xxl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { ...Typography.h3, color: Colors.text },
  modalClose: { fontSize: 24, color: Colors.textSecondary, padding: Spacing.xs },
  achList: { padding: Spacing.md },
  achCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md },
  achCardLocked: { opacity: 0.6 },
  achIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  achEmoji: { fontSize: 20 },
  achInfo: { flex: 1 },
  achName: { ...Typography.label, color: Colors.text },
  achDesc: { ...Typography.caption, color: Colors.textSecondary },
  achReward: { ...Typography.caption, color: Colors.xp, fontWeight: '600', marginTop: 2 },
  achCheck: { fontSize: 20, color: Colors.success, fontWeight: '700' },
});