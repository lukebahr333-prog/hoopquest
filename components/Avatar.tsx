/**
 * Player Avatar Component
 */
import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../lib/colors';

interface AvatarProps {
  username: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  level?: number;
  showLevel?: boolean;
}

export default function Avatar({
  username,
  avatarUrl,
  size = 'md',
  level,
  showLevel = false,
}: AvatarProps) {
  const dimensions = {
    sm: 32,
    md: 48,
    lg: 64,
    xl: 96,
  };

  const fontSize = {
    sm: 14,
    md: 20,
    lg: 28,
    xl: 40,
  };

  const dim = dimensions[size];
  const initial = username.charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {avatarUrl ? (
        <Image
          source={{ uri: avatarUrl }}
          style={[styles.image, { width: dim, height: dim }]}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              width: dim,
              height: dim,
              borderRadius: dim / 2,
            },
          ]}
        >
          <Text style={[styles.initial, { fontSize: fontSize[size] }]}>
            {initial}
          </Text>
        </View>
      )}

      {showLevel && level !== undefined && (
        <View style={[styles.levelBadge, { width: dim * 0.4, height: dim * 0.4, borderRadius: dim * 0.2 }]}>
          <Text style={[styles.levelText, { fontSize: dim * 0.18 }]}>
            {level}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    borderRadius: 9999,
  },
  placeholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.xp,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
    ...Shadows.sm,
  },
  levelText: {
    color: Colors.background,
    fontWeight: '700',
  },
});
