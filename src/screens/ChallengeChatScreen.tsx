import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import { CHAT_KEY, USER_KEY } from '../data/seed';
import type { ChatMessage, User } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ChallengeChat'>;

export default function ChallengeChatScreen({ route }: Props) {
  const { challengeId } = route.params;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const listRef = useRef<FlatList>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const u = await getItem<User>(USER_KEY);
        setUser(u);
        const allMessages = await getItem<ChatMessage[]>(CHAT_KEY);
        if (allMessages) {
          setMessages(allMessages.filter((m) => m.challengeId === challengeId));
        }
      })();
    }, [challengeId])
  );

  const handleSend = async () => {
    if (!text.trim() || !user) return;

    const displayName = user.useAlias ? user.alias : user.displayName || 'You';
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      challengeId,
      authorName: displayName,
      avatarSeed: 'YO',
      text: text.trim(),
      timeLabel: 'Just now',
      isCurrentUser: true,
    };

    const allMessages = (await getItem<ChatMessage[]>(CHAT_KEY)) || [];
    allMessages.push(newMsg);
    await setItem(CHAT_KEY, allMessages);

    setMessages(allMessages.filter((m) => m.challengeId === challengeId));
    setText('');

    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[styles.msgRow, item.isCurrentUser && styles.msgRowMe]}>
      {!item.isCurrentUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.avatarSeed}</Text>
        </View>
      )}
      <View style={[styles.bubble, item.isCurrentUser && styles.bubbleMe]}>
        {!item.isCurrentUser && (
          <Text style={styles.authorName}>{item.authorName}</Text>
        )}
        <Text style={[styles.msgText, item.isCurrentUser && styles.msgTextMe]}>
          {item.text}
        </Text>
        <Text style={[styles.timeLabel, item.isCurrentUser && styles.timeLabelMe]}>
          {item.timeLabel}
        </Text>
      </View>
      {item.isCurrentUser && (
        <View style={styles.avatarMe}>
          <Text style={styles.avatarText}>YO</Text>
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim()}
        >
          <Text style={styles.sendBtnText}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  list: { padding: 16, paddingBottom: 8 },
  // Message row
  msgRow: { flexDirection: 'row', marginBottom: 14, alignItems: 'flex-end' },
  msgRowMe: { justifyContent: 'flex-end' },
  avatar: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: '#E8E0FF',
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  avatarMe: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFE0D6',
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },
  avatarText: { fontSize: 11, fontWeight: '700', color: '#6C47FF' },
  // Bubble
  bubble: {
    backgroundColor: '#fff', borderRadius: 16, borderBottomLeftRadius: 4,
    padding: 12, maxWidth: '72%',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  bubbleMe: {
    backgroundColor: '#FF6B4A', borderBottomLeftRadius: 16, borderBottomRightRadius: 4,
  },
  authorName: { fontSize: 12, fontWeight: '700', color: '#6C47FF', marginBottom: 4 },
  msgText: { fontSize: 14, color: '#333', lineHeight: 20 },
  msgTextMe: { color: '#fff' },
  timeLabel: { fontSize: 10, color: '#aaa', marginTop: 4, alignSelf: 'flex-end' },
  timeLabelMe: { color: 'rgba(255,255,255,0.7)' },
  // Input bar
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', padding: 12,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f0f0f0',
  },
  input: {
    flex: 1, backgroundColor: '#f5f5f7', borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: 15, maxHeight: 100,
  },
  sendBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#FF6B4A',
    justifyContent: 'center', alignItems: 'center', marginLeft: 8,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
