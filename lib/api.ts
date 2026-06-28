/**
 * Iso - API Client Layer
 */

import { getToken } from './auth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

interface ApiOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  authenticated?: boolean;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {}, authenticated = true } = options;

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (authenticated) {
      const token = await getToken();
      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    const config: RequestInit = {
      method,
      headers: requestHeaders,
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        throw new ApiClientError(
          errorData.error || errorData.message || `HTTP ${response.status}`,
          response.status,
          errorData.code
        );
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof ApiClientError) {
        throw error;
      }
      throw new ApiClientError('Network request failed', 0, 'NETWORK_ERROR');
    }
  }

  // Auth
  async register(email: string, username: string, password: string) {
    return this.request<import('./types').AuthResponse>('/auth/register', {
      method: 'POST',
      body: { email, username, password },
      authenticated: false,
    });
  }

  async login(email: string, password: string) {
    return this.request<import('./types').AuthResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      authenticated: false,
    });
  }

  // Profile
  async getProfile() {
    return this.request<import('./types').User>('/auth/me');
  }

  async updateProfile(data: Partial<import('./types').User>) {
    return this.request<{ message: string }>('/profile', {
      method: 'PUT',
      body: data,
    });
  }

  // Workouts
  async getTodayWorkout() {
    return this.request<any>('/workouts/today');
  }

  async generateWorkout() {
    return this.request<any>('/workouts/generate', {
      method: 'POST',
    });
  }

  async completeWorkout(workoutId: string) {
    return this.request<{ message: string; xp_earned: number; coins_earned: number; level_up?: boolean; level?: number; streak?: number; new_streak?: boolean }>('/workouts/complete', {
      method: 'POST',
      body: { workoutId },
    });
  }

  async getWorkoutHistory() {
    return this.request<any[]>('/workouts/history');
  }

  // Skill Trees
  async getSkillTrees() {
    return this.request<any[]>('/skill-trees');
  }

  async unlockSkillNode(category: string, nodeId: string) {
    return this.request<any>('/skill-trees/unlock', {
      method: 'POST',
      body: { category, nodeId },
    });
  }

  // Challenges
  async getChallenges() {
    return this.request<any[]>('/challenges');
  }

  async updateChallengeProgress(challengeId: string, progress: number) {
    return this.request<any>('/challenges/progress', {
      method: 'POST',
      body: { challenge_id: challengeId, progress },
    });
  }

  // Leaderboard
  async getLeaderboard(type: 'global' | 'friends' = 'global') {
    return this.request<any[]>(`/leaderboard?type=${type}`);
  }

  // Achievements
  async getAchievements() {
    return this.request<any[]>('/achievements');
  }

  // AI Coach
  async getCoachingAdvice(query: string) {
    return this.request<import('./types').CoachingAdvice>('/ai/coach', {
      method: 'POST',
      body: { query },
    });
  }

  async generatePersonalizedPlan() {
    return this.request<import('./types').WorkoutPlan>('/ai/workout-plan', {
      method: 'POST',
    });
  }

  // Video Analysis
  async uploadVideo(uri: string) {
    const formData = new FormData();
    formData.append('video', {
      uri,
      type: 'video/mp4',
      name: 'analysis.mp4',
    } as unknown as Blob);

    const token = await getToken();
    const response = await fetch(`${this.baseUrl}/video/analyze`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    if (!response.ok) {
      throw new ApiClientError('Video upload failed', response.status);
    }

    return response.json();
  }

  // Pickup Games
  async getNearbyGames(lat: number, lng: number, radius?: number) {
    return this.request<import('./types').PickupGame[]>(
      `/pickup-games?lat=${lat}&lng=${lng}&radius=${radius || 10}`
    );
  }

  async createGame(data: Omit<import('./types').PickupGame, 'id' | 'host_id' | 'players_joined' | 'status'>) {
    return this.request<import('./types').PickupGame>('/pickup-games', {
      method: 'POST',
      body: data,
    });
  }

  async joinGame(gameId: string) {
    return this.request<import('./types').PickupGame>('/pickup-games/join', {
      method: 'POST',
      body: { game_id: gameId },
    });
  }
}

export class ApiClientError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export const api = new ApiClient(API_BASE_URL);
