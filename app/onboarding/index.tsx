/**
 * Onboarding Wizard - Multi-step onboarding after registration
 * Steps: Position → Age → Height → Experience → Goals → Welcome
 */
import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';
import { api, ApiClientError } from '../lib/api';

const POSITIONS = [
  { key: 'PG', label: 'Point Guard', icon: '🎯', desc: 'Floor general, playmaker' },
  { key: 'SG', label: 'Shooting Guard', icon: '🎯', desc: 'Scorer, shooter' },
  { key: 'SF', label: 'Small Forward', icon: '🔥', desc: 'Versatile wing' },
  { key: 'PF', label: 'Power Forward', icon: '💪', desc: 'Post player, rebounder' },
  { key: 'C', label: 'Center', icon: '🏋️', desc: 'Big man, rim protector' },
];

const EXPERIENCE_LEVELS = [
  { key: 'beginner', label: 'Beginner', desc: 'New to the game' },
  { key: 'intermediate', label: 'Intermediate', desc: 'Played for fun' },
  { key: 'advanced', label: 'Advanced', desc: 'Competitive player' },
  { key: 'elite', label: 'Elite', desc: 'Varsity/college level' },
];

const GOALS = [
  { key: 'shooting', label: 'Improve Shooting', icon: '🎯' },
  { key: 'handles', label: 'Better Handles', icon: '🏀' },
  { key: 'speed', label: 'Get Faster', icon: '⚡' },
  { key: 'defense', label: 'Lock Down D', icon: '🛡️' },
  { key: 'vertical', label: 'Jump Higher', icon: '📈' },
  { key: 'iq', label: 'Basketball IQ', icon: '🧠' },
];

const TOTAL_STEPS = 6;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [position, setPosition] = useState('');
  const [age, setAge] = useState('');
  const [heightFeet, setHeightFeet] = useState('');
  const [heightInches, setHeightInches] = useState('');
  const [experience, setExperience] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [aiPlan, setAiPlan] = useState<string>('');
  const [loadingPlan, setLoadingPlan] = useState(false);

  const toggleGoal = (key: string) => {
    setSelectedGoals(prev =>
      prev.includes(key) ? prev.filter(g => g !== key) : [...prev, key]
    );
  };

  const canProceed = () => {
    switch (step) {
      case 0: return position !== '';
      case 1: return age !== '' && parseInt(age) > 0 && parseInt(age) < 100;
      case 2: return heightFeet !== '' && heightInches !== '';
      case 3: return experience !== '';
      case 4: return selectedGoals.length > 0;
      default: return true;
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await api.updateProfile({
        position,
        age: parseInt(age),
        height: `${heightFeet}'${heightInches}"`,
        experience,
        goals: selectedGoals.join(', '),
      } as any);
      // Generate AI workout plan
      setLoadingPlan(true);
      setStep(5); // Show welcome step
      try {
        const plan = await api.generatePersonalizedPlan();
        setAiPlan(plan.message || 'Focus on fundamentals today. Start with form shooting and ball handling.');
      } catch {
        setAiPlan('Focus on fundamentals today. Start with form shooting, then work on your ball handling.');
      }
      setLoadingPlan(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
      setSaving(false);
    } finally {
      setSaving(false);
    }
  };

  const goToTabs = () => {
    router.replace('/(tabs)');
  };

  const renderProgress = () => (
    <View style={styles.progressRow}>
      {Array.from({ length: TOTAL_STEPS - 1 }).map((_, i) => (
        <View key={i} style={[styles.progressDot, step >= i && styles.progressDotActive]} />
      ))}
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 0: return (
        <View>
          <Text style={styles.stepTitle}>What's your position?</Text>
          <Text style={styles.stepSub}>This helps us tailor your workouts</Text>
          {POSITIONS.map(p => (
            <TouchableOpacity
              key={p.key}
              style={[styles.optionCard, position === p.key && styles.optionCardActive]}
              onPress={() => setPosition(p.key)}
            >
              <Text style={styles.optionIcon}>{p.icon}</Text>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionLabel, position === p.key && styles.optionLabelActive]}>{p.label}</Text>
                <Text style={styles.optionDesc}>{p.desc}</Text>
              </View>
              {position === p.key && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      );

      case 1: return (
        <View>
          <Text style={styles.stepTitle}>How old are you?</Text>
          <Text style={styles.stepSub}>Your age determines drill intensity</Text>
          <TextInput
            style={styles.bigInput}
            placeholder="Enter your age"
            placeholderTextColor={Colors.textTertiary}
            value={age}
            onChangeText={setAge}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
      );

      case 2: return (
        <View>
          <Text style={styles.stepTitle}>What's your height?</Text>
          <Text style={styles.stepSub}>Helps us recommend position-specific drills</Text>
          <View style={styles.heightRow}>
            <View style={styles.heightInput}>
              <TextInput
                style={styles.bigInputSmall}
                placeholder="5"
                placeholderTextColor={Colors.textTertiary}
                value={heightFeet}
                onChangeText={setHeightFeet}
                keyboardType="number-pad"
                maxLength={1}
              />
              <Text style={styles.heightUnit}>ft</Text>
            </View>
            <View style={styles.heightInput}>
              <TextInput
                style={styles.bigInputSmall}
                placeholder="10"
                placeholderTextColor={Colors.textTertiary}
                value={heightInches}
                onChangeText={setHeightInches}
                keyboardType="number-pad"
                maxLength={2}
              />
              <Text style={styles.heightUnit}>in</Text>
            </View>
          </View>
        </View>
      );

      case 3: return (
        <View>
          <Text style={styles.stepTitle}>Your experience level?</Text>
          <Text style={styles.stepSub}>We'll adjust difficulty accordingly</Text>
          {EXPERIENCE_LEVELS.map(e => (
            <TouchableOpacity
              key={e.key}
              style={[styles.optionCard, experience === e.key && styles.optionCardActive]}
              onPress={() => setExperience(e.key)}
            >
              <View style={styles.expDot}>
                <View style={[styles.expDotFill, experience === e.key && styles.expDotFillActive]} />
              </View>
              <View style={styles.optionInfo}>
                <Text style={[styles.optionLabel, experience === e.key && styles.optionLabelActive]}>{e.label}</Text>
                <Text style={styles.optionDesc}>{e.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      );

      case 4: return (
        <View>
          <Text style={styles.stepTitle}>What are your goals?</Text>
          <Text style={styles.stepSub}>Pick as many as you like</Text>
          <View style={styles.goalsGrid}>
            {GOALS.map(g => {
              const isSelected = selectedGoals.includes(g.key);
              return (
                <TouchableOpacity
                  key={g.key}
                  style={[styles.goalCard, isSelected && styles.goalCardActive]}
                  onPress={() => toggleGoal(g.key)}
                >
                  <Text style={styles.goalIcon}>{g.icon}</Text>
                  <Text style={[styles.goalLabel, isSelected && styles.goalLabelActive]}>{g.label}</Text>
                  {isSelected && <Text style={styles.goalCheck}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      );

      case 5: return (
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeEmoji}>🏀</Text>
          <Text style={styles.welcomeTitle}>You're all set!</Text>
          <Text style={styles.welcomeSub}>
            Your profile is ready. Our AI has generated your first workout plan.
          </Text>
          {loadingPlan ? (
            <View style={styles.planLoading}>
              <ActivityIndicator color={Colors.primary} size="large" />
              <Text style={styles.planLoadingText}>AI is building your personalized plan...</Text>
            </View>
          ) : (
            <View style={styles.planCard}>
              <View style={styles.planHeader}>
                <Text style={styles.planIcon}>🤖</Text>
                <Text style={styles.planBadge}>AI POWERED</Text>
              </View>
              <Text style={styles.planTitle}>Your First Workout</Text>
              <Text style={styles.planMessage}>{aiPlan}</Text>
            </View>
          )}
          <TouchableOpacity style={styles.startButton} onPress={goToTabs}>
            <Text style={styles.startButtonText}>Start Playing</Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {step < 5 && (
          <View style={styles.topBar}>
            <Text style={styles.stepIndicator}>Step {step + 1} of {TOTAL_STEPS - 1}</Text>
            {renderProgress()}
          </View>
        )}
        {renderStep()}
        {step < 5 && (
          <View style={styles.buttonRow}>
            {step > 0 && (
              <TouchableOpacity style={styles.backButton} onPress={() => setStep(step - 1)}>
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextButton, step === 0 && styles.nextButtonFull, !canProceed() && styles.nextButtonDisabled]}
              onPress={step === 4 ? handleComplete : () => setStep(step + 1)}
              disabled={!canProceed() || saving}
            >
              {saving ? (
                <ActivityIndicator color={Colors.textOnPrimary} />
              ) : (
                <Text style={styles.nextText}>
                  {step === 4 ? 'Complete Setup' : 'Continue'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.lg, flexGrow: 1 },
  topBar: { marginBottom: Spacing.xl },
  stepIndicator: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.sm },
  progressRow: { flexDirection: 'row', gap: Spacing.sm },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.surfaceLight },
  progressDotActive: { backgroundColor: Colors.primary, width: 24 },
  stepTitle: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.xs },
  stepSub: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  optionCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  optionIcon: { fontSize: 28 },
  optionInfo: { flex: 1 },
  optionLabel: { ...Typography.h4, color: Colors.text, marginBottom: 2 },
  optionLabelActive: { color: Colors.primary },
  optionDesc: { ...Typography.caption, color: Colors.textSecondary },
  checkmark: { fontSize: 20, color: Colors.primary, fontWeight: '700' },
  bigInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    fontSize: 42,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.md,
  },
  heightRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  heightInput: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  bigInputSmall: { fontSize: 36, fontWeight: '700', color: Colors.text, flex: 1, textAlign: 'center' },
  heightUnit: { fontSize: 18, color: Colors.textSecondary, fontWeight: '600' },
  expDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.borderLight, alignItems: 'center', justifyContent: 'center' },
  expDotFill: { width: 10, height: 10, borderRadius: 5 },
  expDotFillActive: { backgroundColor: Colors.primary },
  goalsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  goalCard: { width: '48%', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: Colors.border, position: 'relative' },
  goalCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  goalIcon: { fontSize: 32, marginBottom: Spacing.sm },
  goalLabel: { ...Typography.label, color: Colors.text, textAlign: 'center' },
  goalLabelActive: { color: Colors.primary },
  goalCheck: { position: 'absolute', top: 8, right: 8, fontSize: 16, color: Colors.primary, fontWeight: '700' },
  buttonRow: { flexDirection: 'row', marginTop: 'auto', paddingTop: Spacing.xl, gap: Spacing.md },
  backButton: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  backText: { ...Typography.button, color: Colors.textSecondary },
  nextButton: { flex: 1, backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', ...Shadows.glow },
  nextButtonFull: { flex: 1 },
  nextButtonDisabled: { opacity: 0.5 },
  nextText: { ...Typography.button, color: Colors.textOnPrimary },
  // Welcome step
  welcomeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: Spacing.xxl },
  welcomeEmoji: { fontSize: 80, marginBottom: Spacing.lg },
  welcomeTitle: { ...Typography.h1, color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
  welcomeSub: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl, lineHeight: 24 },
  planLoading: { alignItems: 'center', padding: Spacing.xl },
  planLoadingText: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: Spacing.md, textAlign: 'center' },
  planCard: {
    backgroundColor: Colors.premium + '10',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.premium + '30',
    width: '100%',
    marginBottom: Spacing.xl,
  },
  planHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  planIcon: { fontSize: 24 },
  planBadge: { backgroundColor: Colors.premium + '30', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  planTitle: { ...Typography.h4, color: Colors.text, marginBottom: Spacing.sm },
  planMessage: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  startButton: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', width: '100%', ...Shadows.glow },
  startButtonText: { ...Typography.button, color: Colors.textOnPrimary, fontSize: 18 },
});