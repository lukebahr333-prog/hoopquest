/**
 * Workout Screen - Connected to live API with completion flow
 */
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../../lib/colors';
import XpBar from '../../components/XpBar';
import { api, ApiClientError } from '../../lib/api';
import { WorkoutSkeleton } from '../../components/LoadingSkeleton';

interface Drill {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  duration?: number;
  video_url?: string | null;
  xp_reward?: number;
}

interface TodayWorkout {
  id: string;
  title: string;
  drills: Drill[];
  completed?: boolean;
  xp_earned?: number;
  coins_earned?: number;
}

interface CompleteResult {
  message: string;
  xp_earned: number;
  coins_earned: number;
  level_up?: boolean;
  level?: number;
  streak?: number;
  new_streak?: boolean;
}

export default function WorkoutScreen() {
  const [workout, setWorkout] = useState<TodayWorkout | null>(null);
  const [completedDrills, setCompletedDrills] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [aiPlan, setAiPlan] = useState<{message: string; drills: string[]} | null>(null);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [showAiPlan, setShowAiPlan] = useState(false);

  const fetchWorkout = useCallback(async () => {
    try {
      const data = await api.getTodayWorkout();
      setWorkout(data);
      if (data.completed) {
        // Pre-fill all drills as completed
        const allIds = new Set(data.drills?.map((d: Drill) => d.id) || []);
        setCompletedDrills(allIds);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load workout');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchHistory = async () => {
    try {
      const h = await api.getWorkoutHistory();
      setHistory(h);
    } catch (_) {}
  };

  useEffect(() => {
    fetchWorkout();
    fetchHistory();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWorkout();
    fetchHistory();
  };

  const toggleDrill = (drillId: string) => {
    if (workout?.completed) return;
    setCompletedDrills(prev => {
      const next = new Set(prev);
      if (next.has(drillId)) next.delete(drillId);
      else next.add(drillId);
      return next;
    });
  };

  const handleCompleteWorkout = async () => {
    if (!workout) return;
    if (completedDrills.size === 0) {
      Alert.alert('No drills completed', 'Mark at least one drill as done before completing.');
      return;
    }
    setCompleting(true);
    try {
      const res = await api.completeWorkout(workout.id);
      setResult(res);
      setWorkout(prev => prev ? { ...prev, completed: true, xp_earned: res.xp_earned, coins_earned: res.coins_earned } : prev);
      setShowResults(true);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiClientError ? err.message : 'Failed to complete workout');
    } finally {
      setCompleting(false);
    }
  };

  const difficultyColor = (diff: string) => {
    switch (diff) {
      case 'beginner': return Colors.success;
      case 'intermediate': return Colors.warning;
      case 'advanced': return Colors.error;
      default: return Colors.premium;
    }
  };

  const handleGenerateAiPlan = async () => {
    setGeneratingAi(true);
    setShowAiPlan(true);
    try {
      const plan = await api.generatePersonalizedPlan();
      setAiPlan(plan);
    } catch (err) {
      setAiPlan({
        message: "Today's focus: Form shooting and ball handling fundamentals. Complete 3 sets of form shooting from 5 spots, then 3 sets of stationary dribbling moves.",
        drills: ["d1", "d2", "d3"],
      });
    } finally {
      setGeneratingAi(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <WorkoutSkeleton />
      </SafeAreaView>
    );
  }

  const progressPercent = workout?.drills?.length ? (completedDrills.size / workout.drills.length) * 100 : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Today's Workout</Text>
            <Text style={styles.subtitle}>Complete drills and earn rewards</Text>
          </View>
          <TouchableOpacity style={styles.histButton} onPress={() => { fetchHistory(); setShowHistory(true); }}>
            <Text style={styles.histIcon}>📋</Text>
          </TouchableOpacity>
        </View>

        {/* AI Generate Button */}
        <TouchableOpacity style={[styles.aiGenerateButton, generatingAi && { justifyContent: 'center' }]} onPress={handleGenerateAiPlan} disabled={generatingAi}>
          {generatingAi ? (
            <ActivityIndicator color={Colors.premium} />
          ) : (
            <>
              <Text style={styles.aiGenIcon}>🤖</Text>
              <View style={styles.aiGenInfo}>
                <Text style={styles.aiGenTitle}>AI Workout Generator</Text>
                <Text style={styles.aiGenSub}>Personalized for your level & goals</Text>
              </View>
              <Text style={styles.aiGenArrow}>→</Text>
            </>
          )}
        </TouchableOpacity>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {workout ? (
          <>
            {/* Workout Info Card */}
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutTitle}>{workout.title || 'Daily Workout'}</Text>
              <Text style={styles.workoutMeta}>{workout.drills?.length || 0} drills</Text>
              {workout.completed && (
                <View style={styles.completedBanner}>
                  <Text style={styles.completedText}>✓ Completed</Text>
                </View>
              )}
            </View>

            {/* Progress Bar */}
            <View style={styles.progressSection}>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressLabel}>Progress</Text>
                <Text style={styles.progressCount}>{completedDrills.size}/{workout.drills?.length || 0}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
              </View>
            </View>

            {/* Drills */}
            <Text style={styles.sectionTitle}>Drills</Text>
            {workout.drills?.map((drill) => {
              const isDone = completedDrills.has(drill.id);
              return (
                <TouchableOpacity
                  key={drill.id}
                  style={[styles.drillCard, isDone && styles.drillDone, workout.completed && styles.drillDisabled]}
                  onPress={() => toggleDrill(drill.id)}
                  disabled={workout.completed}
                >
                  <View style={styles.drillLeft}>
                    <View style={[styles.drillCheck, isDone && styles.drillCheckActive]}>
                      {isDone && <Text style={styles.drillCheckIcon}>✓</Text>}
                    </View>
                    <View style={styles.drillInfo}>
                      <Text style={styles.drillName}>{drill.name}</Text>
                      <Text style={styles.drillDesc} numberOfLines={1}>{drill.description}</Text>
                    </View>
                  </View>
                  <View style={styles.drillRight}>
                    <View style={[styles.diffBadge, { backgroundColor: difficultyColor(drill.difficulty) + '20' }]}>
                      <Text style={[styles.diffText, { color: difficultyColor(drill.difficulty) }]}>
                        {drill.difficulty?.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    {drill.xp_reward && (
                      <Text style={styles.drillXp}>+{drill.xp_reward}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Action Buttons */}
            {!workout.completed && (
              <TouchableOpacity
                style={[styles.completeButton, completing && styles.completeButtonDisabled]}
                onPress={handleCompleteWorkout}
                disabled={completing || completedDrills.size === 0}
              >
                {completing ? (
                  <ActivityIndicator color={Colors.textOnPrimary} />
                ) : (
                  <Text style={styles.completeButtonText}>
                    {completedDrills.size === 0 ? 'Complete drills first' : `Complete Workout (${completedDrills.size}/${workout.drills?.length || 0})`}
                  </Text>
                )}
              </TouchableOpacity>
            )}

            {workout.completed && (
              <View style={styles.alreadyDone}>
                <Text style={styles.alreadyDoneIcon}>✅</Text>
                <Text style={styles.alreadyDoneText}>Workout completed! +{workout.xp_earned} XP</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🏀</Text>
            <Text style={styles.emptyText}>No workout today</Text>
            <Text style={styles.emptySub}>Pull down to refresh or check back tomorrow</Text>
          </View>
        )}
      </ScrollView>

      {/* Results Modal */}
      <Modal visible={showResults} animationType="fade" transparent>
        <View style={styles.resultsOverlay}>
          <View style={styles.resultsCard}>
            {result?.level_up ? (
              <>
                <Text style={styles.levelUp}>🎉 LEVEL UP! 🎉</Text>
                <Text style={styles.levelUpText}>You reached Level {result.level}!</Text>
              </>
            ) : (
              <Text style={styles.resultsEmoji}>💪</Text>
            )}
            <Text style={styles.resultsTitle}>Workout Complete!</Text>
            
            <View style={styles.resultsRow}>
              <View style={styles.resultItem}>
                <Text style={styles.resultValue}>+{result?.xp_earned || 0}</Text>
                <Text style={styles.resultLabel}>XP Earned</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultValueCoin}>+{result?.coins_earned || 0}</Text>
                <Text style={styles.resultLabel}>Coins</Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultValueStreak}>🔥{result?.streak || 0}</Text>
                <Text style={styles.resultLabel}>Day Streak</Text>
              </View>
            </View>

            {result?.new_streak && (
              <Text style={styles.newStreak}>New streak milestone! 🔥</Text>
            )}

            <TouchableOpacity style={styles.resultsButton} onPress={() => setShowResults(false)}>
              <Text style={styles.resultsButtonText}>Awesome!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* AI Generated Plan Modal */}
      <Modal visible={showAiPlan} animationType="slide" transparent>
        <View style={styles.histOverlay}>
          <View style={styles.histContent}>
            <View style={styles.histHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 20 }}>🤖</Text>
                <Text style={styles.histTitle}>AI Workout Plan</Text>
              </View>
              <TouchableOpacity onPress={() => setShowAiPlan(false)}>
                <Text style={styles.histClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: Spacing.md }}>
              {generatingAi ? (
                <View style={{ alignItems: 'center', padding: Spacing.xl }}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={{ ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md }}>
                    AI is building your personalized plan...
                  </Text>
                </View>
              ) : aiPlan ? (
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md }}>
                    <View style={{ backgroundColor: Colors.premium + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.sm }}>
                      <Text style={{ ...Typography.caption, color: Colors.premium, fontWeight: '700', fontSize: 10 }}>AI POWERED</Text>
                    </View>
                    <Text style={{ ...Typography.caption, color: Colors.textSecondary }}>Personalized for you</Text>
                  </View>
                  <Text style={{ ...Typography.body, color: Colors.text, lineHeight: 24 }}>
                    {aiPlan.message}
                  </Text>
                  <TouchableOpacity
                    style={{ backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.lg, ...Shadows.glow }}
                    onPress={() => { setShowAiPlan(false); }}
                  >
                    <Text style={{ ...Typography.button, color: Colors.textOnPrimary }}>Start This Workout</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* History Modal */}
      <Modal visible={showHistory} animationType="slide" transparent>
        <View style={styles.histOverlay}>
          <View style={styles.histContent}>
            <View style={styles.histHeader}>
              <Text style={styles.histTitle}>📋 Workout History</Text>
              <TouchableOpacity onPress={() => setShowHistory(false)}>
                <Text style={styles.histClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.histList}>
              {history.length === 0 ? (
                <Text style={styles.noHistory}>No completed workouts yet. Go crush one!</Text>
              ) : (
                history.map((w: any, i: number) => (
                  <View key={w.id || i} style={styles.histItem}>
                    <Text style={styles.histName}>{w.title || 'Workout'}</Text>
                    <Text style={styles.histReward}>+{w.xp_earned || 0} XP · +{w.coins_earned || 0} 🪙</Text>
                    <Text style={styles.histDate}>{w.created_at ? new Date(w.created_at).toLocaleDateString() : ''}</Text>
                  </View>
                ))
              )}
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
  histButton: { backgroundColor: Colors.surface, padding: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
  histIcon: { fontSize: 20 },
  errorBanner: { backgroundColor: Colors.error + '10', borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md },
  errorText: { ...Typography.bodySmall, color: Colors.error, textAlign: 'center' },
  workoutInfo: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  workoutTitle: { ...Typography.h3, color: Colors.text, marginBottom: 4 },
  workoutMeta: { ...Typography.bodySmall, color: Colors.textSecondary },
  completedBanner: { backgroundColor: Colors.success + '20', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, alignSelf: 'flex-start', marginTop: Spacing.sm },
  completedText: { ...Typography.caption, color: Colors.success, fontWeight: '600' },
  progressSection: { marginBottom: Spacing.md },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  progressLabel: { ...Typography.caption, color: Colors.textSecondary },
  progressCount: { ...Typography.label, color: Colors.primary },
  progressTrack: { height: 8, backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: BorderRadius.full },
  sectionTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  drillCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  drillDone: { borderColor: Colors.success + '40', backgroundColor: Colors.success + '08' },
  drillDisabled: { opacity: 0.7 },
  drillLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: Spacing.sm },
  drillCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.borderLight, alignItems: 'center', justifyContent: 'center' },
  drillCheckActive: { borderColor: Colors.success, backgroundColor: Colors.success },
  drillCheckIcon: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  drillInfo: { flex: 1 },
  drillName: { ...Typography.label, color: Colors.text },
  drillDesc: { ...Typography.caption, color: Colors.textSecondary },
  drillRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  diffBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: BorderRadius.sm },
  diffText: { ...Typography.caption, fontWeight: '700', fontSize: 12 },
  drillXp: { ...Typography.caption, color: Colors.xp, fontWeight: '600' },
  completeButton: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.lg, ...Shadows.glow, minHeight: 52, justifyContent: 'center' },
  completeButtonDisabled: { opacity: 0.6 },
  completeButtonText: { ...Typography.button, color: Colors.textOnPrimary },
  alreadyDone: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.success + '10', borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.lg, borderWidth: 1, borderColor: Colors.success + '30' },
  alreadyDoneIcon: { fontSize: 20 },
  alreadyDoneText: { ...Typography.label, color: Colors.success },
  emptyState: { alignItems: 'center', padding: Spacing.xxl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.xs },
  emptySub: { ...Typography.bodySmall, color: Colors.textSecondary, textAlign: 'center' },
  // Results Modal
  resultsOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  resultsCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: Colors.border, ...Shadows.lg },
  levelUp: { ...Typography.h1, color: Colors.xp, marginBottom: Spacing.xs, textAlign: 'center' },
  levelUpText: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.md },
  resultsEmoji: { fontSize: 48, marginBottom: Spacing.sm },
  resultsTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.lg },
  resultsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: Spacing.lg },
  resultItem: { alignItems: 'center' },
  resultValue: { ...Typography.h1, color: Colors.xp, fontSize: 28 },
  resultValueCoin: { ...Typography.h1, color: Colors.coin, fontSize: 28 },
  resultValueStreak: { ...Typography.h1, color: Colors.streakActive, fontSize: 28 },
  resultLabel: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  newStreak: { ...Typography.bodySmall, color: Colors.streakActive, fontWeight: '600', marginBottom: Spacing.md },
  resultsButton: { backgroundColor: Colors.primary, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, marginTop: Spacing.sm },
  resultsButtonText: { ...Typography.button, color: Colors.textOnPrimary },
  // History Modal
  histOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  histContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, maxHeight: '70%', paddingBottom: Spacing.xxl },
  histHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  histTitle: { ...Typography.h3, color: Colors.text },
  histClose: { fontSize: 24, color: Colors.textSecondary, padding: Spacing.xs },
  histList: { padding: Spacing.md },
  noHistory: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', padding: Spacing.xl },
  histItem: { backgroundColor: Colors.surfaceLight, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  histName: { ...Typography.label, color: Colors.text },
  histReward: { ...Typography.caption, color: Colors.xp, fontWeight: '600', marginTop: 2 },
  histDate: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  // AI Generate
  aiGenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.premium + '10',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.premium + '30',
    gap: Spacing.md,
    minHeight: 60,
  } as any,
  aiGenIcon: { fontSize: 28 },
  aiGenInfo: { flex: 1 },
  aiGenTitle: { ...Typography.label, color: Colors.premium },
  aiGenSub: { ...Typography.caption, color: Colors.textSecondary },
  aiGenArrow: { fontSize: 20, color: Colors.premium },
});