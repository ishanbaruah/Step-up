import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem } from '../storage';
import { CHALLENGES_KEY, PARTICIPANTS_KEY } from '../data/seed';
import type { Challenge, Participant } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PastDetail'>;

export default function PastDetailScreen({ route }: Props) {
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
        if (parts) {
          setParticipants([...parts].sort((a, b) => b.totalSteps - a.totalSteps));
        }
      })();
    }, [challengeId])
  );

  if (!challenge) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{challenge.type === 'team' ? 'Team' : 'Individual'}</Text>
        </View>
        <Text style={styles.title}>{challenge.title}</Text>
        <Text style={styles.dates}>{challenge.startLabel} → {challenge.endLabel}</Text>
      </View>

      {challenge.resultSummary && (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Your Result</Text>
          <Text style={styles.resultText}>{challenge.resultSummary}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Final Leaderboard</Text>
      <View style={styles.leaderboard}>
        {participants.map((p, index) => {
          const rank = index + 1;
          const isMe = p.isCurrentUser;
          return (
            <View key={p.id} style={[styles.row, isMe && styles.rowHighlight]}>
              <Text style={[styles.rank, rank <= 3 && styles.rankTop]}>{rank}</Text>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{p.avatarSeed}</Text>
              </View>
              <View style={styles.nameCol}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, isMe && styles.nameHighlight]}>
                    {p.isCurrentUser ? 'You' : p.name}
                  </Text>
                  {isMe && (
                    <View style={styles.youBadge}>
                      <Text style={styles.youBadgeText}>YOU</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.steps}>{p.totalSteps.toLocaleString()} steps</Text>
              </View>
            </View>
          );
        })}
      </View>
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
  dates: { fontSize: 13, color: '#888' },
  resultCard: {
    backgroundColor: '#F5F0FF', borderRadius: 16, padding: 20, marginBottom: 20,
  },
  resultLabel: { fontSize: 12, fontWeight: '600', color: '#6C47FF', marginBottom: 6 },
  resultText: { fontSize: 16, fontWeight: '600', color: '#1a1a2e' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
  leaderboard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  rowHighlight: {
    backgroundColor: '#F5F0FF', marginHorizontal: -8, paddingHorizontal: 8,
    borderRadius: 10, borderBottomWidth: 0,
  },
  rank: { width: 28, fontSize: 14, fontWeight: '600', color: '#999' },
  rankTop: { color: '#FF6B4A' },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8E0FF',
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  avatarText: { fontSize: 12, fontWeight: '700', color: '#6C47FF' },
  nameCol: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 14, fontWeight: '600', color: '#333' },
  nameHighlight: { color: '#6C47FF' },
  youBadge: {
    backgroundColor: '#6C47FF', paddingHorizontal: 5, paddingVertical: 1,
    borderRadius: 4, marginLeft: 6,
  },
  youBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  steps: { fontSize: 12, color: '#888', marginTop: 2 },
});
