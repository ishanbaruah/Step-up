import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import { CHALLENGES_KEY, PARTICIPANTS_KEY } from '../data/seed';
import type { Challenge, Participant } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'UpcomingDetail'>;

export default function UpcomingDetailScreen({ route }: Props) {
  const { challengeId } = route.params;
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const challenges = await getItem<Challenge[]>(CHALLENGES_KEY);
        const found = challenges?.find((c) => c.id === challengeId) ?? null;
        setChallenge(found);
        const parts = await getItem<Participant[]>(PARTICIPANTS_KEY);
        if (parts) setParticipants(parts);
      })();
    }, [challengeId])
  );

  const handleJoin = async () => {
    if (!challenge) return;
    const challenges = await getItem<Challenge[]>(CHALLENGES_KEY);
    if (!challenges) return;
    const updated = challenges.map((c) =>
      c.id === challengeId ? { ...c, joined: true } : c
    );
    await setItem(CHALLENGES_KEY, updated);
    setChallenge({ ...challenge, joined: true });
  };

  if (!challenge) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{challenge.type === 'team' ? 'Team' : 'Individual'}</Text>
        </View>
        <Text style={styles.title}>{challenge.title}</Text>
        <Text style={styles.desc}>{challenge.description}</Text>
        <Text style={styles.dates}>{challenge.startLabel} → {challenge.endLabel}</Text>
        <Text style={styles.meta}>
          {challenge.durationDays} days · {challenge.stepTarget.toLocaleString()} steps target
        </Text>
      </View>

      {!challenge.joined ? (
        <TouchableOpacity style={styles.joinBtn} onPress={handleJoin}>
          <Text style={styles.joinBtnText}>Join Challenge</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.joinedBadge}>
          <Text style={styles.joinedText}>✓ You're in!</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Participants Preview</Text>
      {participants.slice(0, 5).map((p) => (
        <View key={p.id} style={styles.row}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{p.avatarSeed}</Text>
          </View>
          <Text style={styles.name}>{p.isCurrentUser ? 'You' : p.name}</Text>
        </View>
      ))}
      {participants.length > 5 && (
        <Text style={styles.moreText}>+{participants.length - 5} more</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  content: { padding: 20, paddingTop: 16 },
  header: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  badge: {
    alignSelf: 'flex-start', backgroundColor: '#F0EAFF',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#6C47FF' },
  title: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  desc: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 10 },
  dates: { fontSize: 13, color: '#888', marginBottom: 4 },
  meta: { fontSize: 13, color: '#999' },
  joinBtn: {
    backgroundColor: '#FF6B4A', paddingVertical: 16, borderRadius: 12,
    alignItems: 'center', marginBottom: 24,
  },
  joinBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  joinedBadge: {
    backgroundColor: '#E8F5E9', paddingVertical: 14, borderRadius: 12,
    alignItems: 'center', marginBottom: 24,
  },
  joinedText: { color: '#2E7D32', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8E0FF',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarText: { fontSize: 12, fontWeight: '700', color: '#6C47FF' },
  name: { fontSize: 15, color: '#333' },
  moreText: { fontSize: 13, color: '#888', marginTop: 4 },
});
