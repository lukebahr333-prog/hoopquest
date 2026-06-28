/**
 * Coins Shop Screen
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  category: string;
  premium?: boolean;
}

const SHOP_ITEMS: ShopItem[] = [
  // Training
  { id: 't1', name: 'Pro Shooting Program', description: 'Advanced shooting drills & form analysis', price: 500, icon: '🎯', category: 'training' },
  { id: 't2', name: 'Handle Mastery Course', description: 'Elite ball handling workout series', price: 750, icon: '🏀', category: 'training' },
  { id: 't3', name: 'Position-Specific Plan', description: 'Tailored workouts for your position', price: 300, icon: '📋', category: 'training' },
  { id: 't4', name: 'Speed & Agility Pack', description: 'Athleticism-focused drill bundle', price: 400, icon: '⚡', category: 'training' },
  // Cosmetics
  { id: 'c1', name: 'Golden Ball Avatar', description: 'Exclusive golden basketball avatar frame', price: 200, icon: '🌟', category: 'cosmetics' },
  { id: 'c2', name: 'Flame Profile Frame', description: 'Animated flames around your profile', price: 350, icon: '🔥', category: 'cosmetics' },
  { id: 'c3', name: 'MVP Title Badge', description: 'Show off with an MVP title badge', price: 1000, icon: '👑', category: 'cosmetics' },
  { id: 'c4', name: 'Court King Banner', description: 'Custom profile banner with court design', price: 250, icon: '🏟️', category: 'cosmetics' },
  // AI Coach
  { id: 'a1', name: 'Advanced AI Coaching', description: 'Deeper form analysis & personalized tips', price: 600, icon: '🤖', category: 'ai' },
  { id: 'a2', name: 'Seasonal Training Plan', description: 'AI-generated 3-month training roadmap', price: 800, icon: '📅', category: 'ai', premium: true },
  { id: 'a3', name: 'Video Review Session', description: 'AI analysis of your recorded drills', price: 400, icon: '🎬', category: 'ai' },
  // Marketplace
  { id: 'm1', name: 'Custom Basketball Skin', description: 'Exclusive CourtQuest ball design', price: 150, icon: '🏀', category: 'marketplace' },
  { id: 'm2', name: 'Pro Jersey Pack', description: 'Set of 3 premium jersey designs', price: 300, icon: '👕', category: 'marketplace' },
  { id: 'm3', name: 'Court Theme: Sunset', description: 'Beautiful sunset-themed court overlay', price: 250, icon: '🌅', category: 'marketplace' },
];

const CATEGORIES = [
  { key: 'training', label: 'Training', icon: '💪' },
  { key: 'cosmetics', label: 'Cosmetics', icon: '✨' },
  { key: 'ai', label: 'AI Coach', icon: '🤖' },
  { key: 'marketplace', label: 'Marketplace', icon: '🛒' },
];

export default function ShopScreen() {
  const [selectedCategory, setSelectedCategory] = useState('training');
  const [userCoins] = useState(500); // Will come from API

  const filteredItems = SHOP_ITEMS.filter(item => item.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Shop</Text>
            <Text style={styles.subtitle}>Spend your coins on upgrades</Text>
          </View>
          <View style={styles.coinDisplay}>
            <Text style={styles.coinIcon}>🪙</Text>
            <Text style={styles.coinAmount}>{userCoins}</Text>
          </View>
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.catChip, selectedCategory === cat.key && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat.key)}
            >
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={[styles.catLabel, selectedCategory === cat.key && styles.catLabelActive]}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Items Grid */}
        <View style={styles.itemsGrid}>
          {filteredItems.map((item) => (
            <TouchableOpacity key={item.id} style={[styles.itemCard, item.premium && styles.itemPremium]}>
              <View style={styles.itemIconWrap}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
              </View>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemDesc} numberOfLines={2}>{item.description}</Text>
              <View style={styles.itemFooter}>
                {item.premium ? (
                  <View style={styles.premiumBadge}>
                    <Text style={styles.premiumBadgeText}>PREMIUM</Text>
                  </View>
                ) : (
                  <Text style={styles.itemPrice}>{item.price} 🪙</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.lg },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary },
  coinDisplay: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.xp + '15', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, gap: 4 },
  coinIcon: { fontSize: 16 },
  coinAmount: { ...Typography.h4, color: Colors.xp },
  catRow: { marginBottom: Spacing.md },
  catChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border, gap: 4 },
  catChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  catIcon: { fontSize: 16 },
  catLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  catLabelActive: { color: Colors.primary },
  itemsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  itemCard: { width: '48%', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  itemPremium: { borderColor: Colors.premium + '40', backgroundColor: Colors.premium + '08' },
  itemIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm, alignSelf: 'center' },
  itemIcon: { fontSize: 24 },
  itemName: { ...Typography.label, color: Colors.text, textAlign: 'center', marginBottom: 4 },
  itemDesc: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.sm },
  itemFooter: { alignItems: 'center', marginTop: 'auto' },
  premiumBadge: { backgroundColor: Colors.premium + '20', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  premiumBadgeText: { ...Typography.caption, color: Colors.premium, fontWeight: '700', fontSize: 10 },
  itemPrice: { ...Typography.label, color: Colors.xp },
});