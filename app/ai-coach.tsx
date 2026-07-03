/**
 * AI Coach Chat Screen
 * Chat interface where players ask basketball questions and get AI coaching advice
 */
import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, BorderRadius, Spacing, Typography, Shadows } from '../lib/colors';
import { api, ApiClientError } from '../lib/api';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  'How do I improve my left-hand dribble?',
  'Tips for better shooting form',
  'How to increase my vertical jump',
  'Best drills for footwork',
  'How to read defenses better',
];

export default function AiCoachScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Hey there! I'm your AI basketball coach. Ask me anything about improving your game, drills, techniques, or strategy. 🏀",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const scrollRef = useRef<ScrollView>(null);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await api.getCoachingAdvice(text.trim());
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response.advice || "Great question! Focus on the fundamentals - practice your form, stay consistent, and don't forget to stretch!",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I couldn't process that right now. Try again in a moment!",
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (text: string) => {
    setFavorites(prev =>
      prev.includes(text) ? prev.filter(f => f !== text) : [...prev, text]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>AI Coach</Text>
          <Text style={styles.headerSub}>Your personal basketball mentor</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/shop')}>
          <Text style={styles.premiumIcon}>✨</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View key={msg.id} style={[styles.messageRow, msg.isUser && styles.messageRowUser]}>
              {!msg.isUser && (
                <View style={styles.coachAvatar}>
                  <Text style={styles.coachAvatarText}>🤖</Text>
                </View>
              )}
              <View style={[styles.messageBubble, msg.isUser ? styles.userBubble : styles.coachBubble]}>
                <Text style={[styles.messageText, msg.isUser && styles.userMessageText]}>
                  {msg.text}
                </Text>
                <View style={styles.messageFooter}>
                  <Text style={styles.messageTime}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  {!msg.isUser && msg.id !== 'welcome' && (
                    <TouchableOpacity onPress={() => toggleFavorite(msg.text)}>
                      <Text style={styles.favoriteIcon}>
                        {favorites.includes(msg.text) ? '⭐' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))}
          {loading && (
            <View style={styles.loadingRow}>
              <View style={styles.coachAvatar}>
                <Text style={styles.coachAvatarText}>🤖</Text>
              </View>
              <View style={styles.loadingBubble}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.loadingText}>Thinking...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick questions */}
        {messages.length <= 2 && (
          <View style={styles.quickRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickContent}>
              {QUICK_QUESTIONS.map((q, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.quickChip}
                  onPress={() => sendMessage(q)}
                >
                  <Text style={styles.quickText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Ask your coach anything..."
            placeholderTextColor={Colors.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!inputText.trim() || loading) && styles.sendButtonDisabled]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim() || loading}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: Spacing.md,
  },
  backIcon: { fontSize: 24, color: Colors.text },
  headerInfo: { flex: 1 },
  headerTitle: { ...Typography.h4, color: Colors.text },
  headerSub: { ...Typography.caption, color: Colors.textSecondary },
  premiumIcon: { fontSize: 24 },
  chatArea: { flex: 1 },
  chatContent: { padding: Spacing.md, paddingBottom: Spacing.lg },
  messageRow: { flexDirection: 'row', marginBottom: Spacing.md, alignItems: 'flex-end', gap: Spacing.sm },
  messageRowUser: { justifyContent: 'flex-end' },
  coachAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary + '20', alignItems: 'center', justifyContent: 'center' },
  coachAvatarText: { fontSize: 16 },
  messageBubble: { maxWidth: '80%', borderRadius: BorderRadius.lg, padding: Spacing.md, ...Shadows.sm },
  coachBubble: { backgroundColor: Colors.surface, borderTopLeftRadius: 4 },
  userBubble: { backgroundColor: Colors.primary, borderTopRightRadius: 4 },
  messageText: { ...Typography.body, color: Colors.text, lineHeight: 22 },
  userMessageText: { color: Colors.textOnPrimary },
  messageFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.xs },
  messageTime: { ...Typography.caption, color: Colors.textTertiary, fontSize: 10 },
  favoriteIcon: { fontSize: 16, marginLeft: Spacing.sm },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  loadingBubble: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, borderTopLeftRadius: 4 },
  loadingText: { ...Typography.bodySmall, color: Colors.textSecondary },
  quickRow: { paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  quickContent: { gap: Spacing.sm },
  quickChip: { backgroundColor: Colors.surface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  quickText: { ...Typography.caption, color: Colors.primary, fontWeight: '500' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: 16,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadows.glow },
  sendButtonDisabled: { opacity: 0.5 },
  sendIcon: { fontSize: 18, color: Colors.textOnPrimary },
});