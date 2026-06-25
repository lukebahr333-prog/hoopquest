/**
 * CourtQuest AI - TypeScript Interfaces matching backend schema
 */

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  level: number;
  xp: number;
  coins: number;
  streak: number;
  premium_expires?: string;
  position?: string;
  age?: number;
  height?: number;
  experience?: string;
  goals?: string;
  created_at: string;
}

export interface SkillTree {
  id: string;
  user_id: string;
  skill_category: SkillCategory;
  nodes_unlocked: string[];
  total_xp: number;
  level: number;
}

export type SkillCategory =
  | 'shooting'
  | 'ball_handling'
  | 'passing'
  | 'defense'
  | 'athleticism'
  | 'basketball_iq';

export interface SkillTreeNode {
  id: string;
  name: string;
  description: string;
  category: SkillCategory;
  xp_cost: number;
  coin_cost: number;
  prerequisites: string[];
  icon: string;
  tier: number;
}

export interface Workout {
  id: string;
  user_id: string;
  title: string;
  drill_ids: string[];
  date: string;
  duration: number;
  completed: boolean;
  xp_earned: number;
  coins_earned: number;
}

export interface Drill {
  id: string;
  name: string;
  description: string;
  category: SkillCategory;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'elite';
  duration: number;
  reps?: number;
  sets?: number;
  instructions: string[];
  tips: string[];
  video_url?: string;
}

export interface WorkoutHistory {
  id: string;
  user_id: string;
  drill_id: string;
  reps: number;
  sets: number;
  score?: number;
  date: string;
  notes?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  coins_reward: number;
  condition: AchievementCondition;
}

export interface AchievementCondition {
  type: 'workout_count' | 'streak' | 'level' | 'skill_unlock' | 'total_xp' | 'challenge';
  value: number;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  achievement?: Achievement;
}

export interface DailyQuest {
  id: string;
  user_id: string;
  quest_id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  xp_reward: number;
  coins_reward: number;
  completed: boolean;
  date: string;
}

export interface PickupGame {
  id: string;
  host_id: string;
  host_name?: string;
  location_lat: number;
  location_lng: number;
  location_name: string;
  time: string;
  players_needed: number;
  players_joined: string[];
  skill_level: string;
  status: 'active' | 'full' | 'cancelled';
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  xp_reward: number;
  coins_reward: number;
  start_date: string;
  end_date: string;
}

export interface UserChallenge {
  id: string;
  user_id: string;
  challenge_id: string;
  progress: number;
  completed: boolean;
  challenge?: Challenge;
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  avatar?: string;
  level: number;
  xp: number;
  rank: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface WorkoutPlan {
  title: string;
  description: string;
  drills: Drill[];
  duration: number;
  difficulty: string;
  focus_areas: SkillCategory[];
}

export interface CoachingAdvice {
  tip: string;
  drill_suggestion: string;
  focus_area: string;
  motivation: string;
}

export interface LevelInfo {
  level: number;
  title: LevelTitle;
  xp: number;
  xp_for_next: number;
  progress: number; // 0-1
  prestige?: number;
}

export type LevelTitle =
  | 'Rookie'
  | 'Starter'
  | 'Varsity'
  | 'All-Star'
  | 'MVP';

export const LEVEL_TITLES: Record<number, LevelTitle> = {
  1: 'Rookie',
  10: 'Rookie',
  11: 'Starter',
  25: 'Starter',
  26: 'Varsity',
  50: 'Varsity',
  51: 'All-Star',
  100: 'All-Star',
};

export const XP_PER_LEVEL = 100;

export function getLevelTitle(level: number): LevelTitle {
  if (level >= 101) return 'MVP';
  if (level >= 51) return 'All-Star';
  if (level >= 26) return 'Varsity';
  if (level >= 11) return 'Starter';
  return 'Rookie';
}

export function getXpForLevel(level: number): number {
  return level * XP_PER_LEVEL;
}

export function getLevelProgress(xp: number, level: number): number {
  const xpForCurrent = getXpForLevel(level);
  const xpForNext = getXpForLevel(level + 1);
  const earned = xp - (xpForCurrent - XP_PER_LEVEL);
  const needed = xpForNext - (xpForCurrent - XP_PER_LEVEL);
  return Math.min(earned / needed, 1);
}
