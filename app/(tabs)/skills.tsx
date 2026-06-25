/**
 * Skills Screen - Skill Trees
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import SkillTreeNodeComponent from '../../components/SkillTreeNode';
import { SkillCategory, SkillTreeNode } from '../../lib/types';

const SKILL_CATEGORIES: { key: SkillCategory; label: string; icon: string; progress: number }[] = [
  { key: 'shooting', label: 'Shooting', icon: '🎯', progress: 0.35 },
  { key: 'ball_handling', label: 'Ball Handling', icon: '🏀', progress: 0.5 },
  { key: 'passing', label: 'Passing', icon: '🤝', progress: 0.2 },
  { key: 'defense', label: 'Defense', icon: '🛡️', progress: 0.15 },
  { key: 'athleticism', label: 'Athleticism', icon: '⚡', progress: 0.25 },
  { key: 'basketball_iq', label: 'Basketball IQ', icon: '🧠', progress: 0.1 },
];

const MOCK_NODES: SkillTreeNode[] = [
  { id: 's1', name: 'Form Shooting', description: 'Master basic shooting form', category: 'shooting', xp_cost: 100, coin_cost: 0, prerequisites: [], icon: '🎯', tier: 1 },
  { id: 's2', name: 'Catch & Shoot', description: 'Shoot off the catch', category: 'shooting', xp_cost: 250, coin_cost: 50, prerequisites: ['s1'], icon: '🎯', tier: 2 },
  { id: 'h1', name: 'Stationary Dribble', description: 'Basic dribbling control', category: 'ball_handling', xp_cost: 100, coin_cost: 0, prerequisites: [], icon: '🏀', tier: 1 },
  { id: 'h2', name: 'Crossover', description: 'Basic crossover move', category: 'ball_handling', xp_cost: 200, coin_cost: 30, prerequisites: ['h1'], icon: '🏀', tier: 2 },
];

export default function SkillsScreen() {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory>('shooting');
  const [unlockedNodes] = useState<Set<string>>(new Set(['s1', 'h1']));

  const category = SKILL_CATEGORIES.find(c => c.key === selectedCategory)!;
  const categoryNodes = MOCK_NODES.filter(n => n.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Skill Trees</Text>
        <Text style={styles.subtitle}>Unlock new abilities and grow your game</Text>

        {/* Category Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {SKILL_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.catCard, selectedCategory === cat.key && styles.catCardActive]}
              onPress={() => setSelectedCategory(cat.key)}
            >
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={[styles.catLabel, selectedCategory === cat.key && styles.catLabelActive]}>
                {cat.label}
              </Text>
              <View style={styles.catProgressBg}>
                <View style={[styles.catProgressFill, { width: `${cat.progress * 100}%` }]} />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Selected Category Header */}
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryIcon}>{category.icon}</Text>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryTitle}>{category.label}</Text>
            <Text style={styles.categoryProgress}>
              {Math.round(category.progress * 100)}% complete
            </Text>
          </View>
        </View>

        {/* Skill Nodes Grid */}
        <View style={styles.nodesGrid}>
          {categoryNodes.map((node) => (
            <SkillTreeNodeComponent
              key={node.id}
              node={node}
              unlocked={unlockedNodes.has(node.id)}
              canUnlock={!unlockedNodes.has(node.id) && node.prerequisites.every(p => unlockedNodes.has(p))}
              onPress={() => {}}
            />
          ))}
        </View>

        {/* Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Skill Tree Stats</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>2</Text>
              <Text style={styles.statLabel}>Unlocked</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>4</Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>450 XP</Text>
              <Text style={styles.statLabel}>Invested</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  catRow: { marginBottom: Spacing.md },
  catCard: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginRight: Spacing.sm,
    width: 90,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '10' },
  catIcon: { fontSize: 24, marginBottom: 4 },
  catLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
  catLabelActive: { color: Colors.primary },
  catProgressBg: { width: '100%', height: 3, backgroundColor: Colors.surfaceLight, borderRadius: 2, marginTop: 4 },
  catProgressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryIcon: { fontSize: 32 },
  categoryInfo: { flex: 1 },
  categoryTitle: { ...Typography.h4, color: Colors.text },
  categoryProgress: { ...Typography.caption, color: Colors.textSecondary },
  nodesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  statsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statsTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { ...Typography.h3, color: Colors.primary },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },
});
