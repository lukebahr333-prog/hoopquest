/**
 * Workout Screen
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import WorkoutCard from '../../components/WorkoutCard';

const WORKOUTS = [
  { title: 'Ball Handling Basics', duration: 20, difficulty: 'beginner', focusAreas: ['Dribbling', 'Control'], drillCount: 3, xpReward: 75, coinReward: 15 },
  { title: 'Mid-Range Mastery', duration: 30, difficulty: 'intermediate', focusAreas: ['Shooting', 'Footwork'], drillCount: 4, xpReward: 100, coinReward: 25 },
  { title: 'Defensive Stance', duration: 25, difficulty: 'intermediate', focusAreas: ['Defense', 'Agility'], drillCount: 3, xpReward: 90, coinReward: 20 },
  { title: 'Advanced Handle', duration: 35, difficulty: 'advanced', focusAreas: ['Dribbling', 'Crossovers'], drillCount: 5, xpReward: 150, coinReward: 35 },
  { title: 'Elite Shooting Form', duration: 40, difficulty: 'elite', focusAreas: ['Shooting', 'Mechanics'], drillCount: 6, xpReward: 200, coinReward: 50 },
];

const CATEGORIES = ['All', 'Shooting', 'Dribbling', 'Defense', 'Passing', 'Athleticism'];

export default function WorkoutScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Training Plans</Text>
        <Text style={styles.subtitle}>Choose your workout and level up</Text>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.filterText, selectedCategory === cat && styles.filterTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* AI Generate Button */}
        <TouchableOpacity style={styles.aiButton}>
          <Text style={styles.aiIcon}>🤖</Text>
          <View>
            <Text style={styles.aiButtonTitle}>AI Workout Generator</Text>
            <Text style={styles.aiButtonSubtitle}>Personalized for your skill level</Text>
          </View>
          <Text style={styles.aiArrow}>→</Text>
        </TouchableOpacity>

        {/* Workout List */}
        {WORKOUTS.map((workout, index) => (
          <WorkoutCard key={index} {...workout} onPress={() => {}} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  filterRow: { marginBottom: Spacing.md },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  filterText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: Colors.primary,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.premium + '15',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.premium + '30',
    gap: Spacing.md,
  },
  aiIcon: { fontSize: 28 },
  aiButtonTitle: { ...Typography.label, color: Colors.premium },
  aiButtonSubtitle: { ...Typography.caption, color: Colors.textSecondary },
  aiArrow: { fontSize: 20, color: Colors.premium, marginLeft: 'auto' },
});
