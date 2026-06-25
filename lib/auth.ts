/**
 * CourtQuest AI - Authentication & Token Storage
 */

import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'courtquest-auth-token';
const USER_KEY = 'courtquest-user-data';

export async function saveToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (error) {
    console.error('Failed to save token:', error);
  }
}

export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error('Failed to get token:', error);
    return null;
  }
}

export async function removeToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error('Failed to remove token:', error);
  }
}

export async function saveUserData(data: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(USER_KEY, data);
  } catch (error) {
    console.error('Failed to save user data:', error);
  }
}

export async function getUserData(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(USER_KEY);
  } catch (error) {
    console.error('Failed to get user data:', error);
    return null;
  }
}

export async function removeUserData(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(USER_KEY);
  } catch (error) {
    console.error('Failed to remove user data:', error);
  }
}

export async function clearAuth(): Promise<void> {
  await removeToken();
  await removeUserData();
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return token !== null;
}
