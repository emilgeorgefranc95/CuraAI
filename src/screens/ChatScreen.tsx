import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  TextInput, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator,
  type ScrollViewInstance,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, shadows } from '../theme/colors';
import { api } from '../api/client';

const QUICK_PROMPTS = ['Missed a dose', 'Side effects', 'Food rules'];

export default function ChatScreen() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    { role: 'assistant', content: 'Hi! I\'m your medication companion. Ask me anything about your medicines \u2014 what they\'re for, side effects, food rules, or what to do if you missed a dose. I\'m here to help! \ud83d\udc9b' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [companionName, setCompanionName] = useState('Kiora');
  const [companionEmoji, setCompanionEmoji] = useState('\ud83d\udc69\u200d\ud83d\udcbc');
  const scrollRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    (async () => {
      const name = await AsyncStorage.getItem('companionName');
      const emoji = await AsyncStorage.getItem('companionEmoji');
      if (name) setCompanionName(name);
      if (emoji) setCompanionEmoji(emoji);
    })();
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const userId = await AsyncStorage.getItem('userId');
      const res = await api.sendMessage(userId || 'demo', text.trim());
      setMessages(prev => [...prev, { role: 'assistant', content: res.reply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I\'m having trouble connecting right now. Please try again in a moment. In the meantime, if it\'s urgent, please contact your doctor. \ud83d\ude4f',
      }]);
    }
    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerAvatar}>
          <Text style={styles.headerEmoji}>{companionEmoji}</Text>
        </View>
        <View>
          <Text style={styles.headerName}>{companionName}</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>online {'\u00b7'} Your caring companion</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messageList}
          contentContainerStyle={styles.messageListContent}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, i) => (
            <View key={i} style={[styles.msgRow, msg.role === 'user' && styles.msgRowUser]}>
              {msg.role === 'assistant' && (
                <View style={styles.msgAvatar}>
                  <Text style={styles.msgAvatarEmoji}>{companionEmoji}</Text>
                </View>
              )}
              <View style={[styles.msgBubble, msg.role === 'user' ? styles.msgBubbleUser : styles.msgBubbleAI]}>
                <Text style={[styles.msgText, msg.role === 'user' && styles.msgTextUser]}>{msg.content}</Text>
              </View>
            </View>
          ))}
          {loading && (
            <View style={styles.msgRow}>
              <View style={styles.msgAvatar}>
                <Text style={styles.msgAvatarEmoji}>{companionEmoji}</Text>
              </View>
              <View style={[styles.msgBubble, styles.msgBubbleAI]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.quickRow}>
          {QUICK_PROMPTS.map(q => (
            <TouchableOpacity key={q} style={styles.quickPill} onPress={() => sendMessage(q)}>
              <Text style={styles.quickText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`Ask ${companionName} anything...`}
            placeholderTextColor={colors.textMuted}
            multiline
            onSubmitEditing={() => sendMessage(input)}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim() || loading}
          >
            <Text style={styles.sendBtnText}>{'\u2191'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.borderLight, backgroundColor: colors.surface,
    gap: 12,
  },
  headerAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  headerEmoji: { fontSize: 22 },
  headerName: { fontSize: 18, fontWeight: '700', color: colors.text },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success },
  onlineText: { fontSize: 12, color: colors.textSecondary },
  chatArea: { flex: 1 },
  messageList: { flex: 1 },
  messageListContent: { padding: 20, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' },
  msgRowUser: { justifyContent: 'flex-end' },
  msgAvatar: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  msgAvatarEmoji: { fontSize: 16 },
  msgBubble: { maxWidth: '75%', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 },
  msgBubbleAI: { backgroundColor: colors.primaryLight, borderBottomLeftRadius: 4 },
  msgBubbleUser: { backgroundColor: colors.surface, borderBottomRightRadius: 4, ...shadows.card as any },
  msgText: { fontSize: 15, color: colors.text, lineHeight: 22 },
  msgTextUser: { color: colors.text },
  quickRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, paddingBottom: 8 },
  quickPill: {
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.surface,
  },
  quickText: { fontSize: 13, color: colors.textSecondary },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.borderLight, backgroundColor: colors.surface,
    gap: 10,
  },
  input: {
    flex: 1, fontSize: 15, color: colors.text, backgroundColor: colors.background,
    borderRadius: 24, paddingHorizontal: 18, paddingVertical: 10, maxHeight: 100,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { fontSize: 20, color: '#fff', fontWeight: '700' },
});
