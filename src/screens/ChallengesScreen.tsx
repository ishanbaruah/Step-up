import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getItem, setItem } from '../storage';
import { CHALLENGES_KEY } from '../data/seed';
import type { Challenge } from '../data/types';
import type { RootStackParamList } from '../navigation/types';

type Tab = 'current' | 'upcoming' | 'past';

export default function ChallengesScreen() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [tab, setTab] = useState<Tab>('current');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useFocusEffect(
    useCallback(() => {
      getItem<Challenge[]>(CHALLENGES_KEY).then((data) => {
        if (data) setChallenges(data);
      });
    }, [])
  );

  const filtered = challenges.filter((c) => c.status === tab);

  const handleJoin = async (id: string) => {
    const updated = challenges.map((c) =>
      c.id === id ? { ...c, joined: true } : c
    );
    setChallenges(updated);
    await setItem(CHALLENGES_KEY, updated);
  };

  const handlePress = (item: Challenge) => {
    if (item.status === 'current') {
      navigation.navigate('ChallengeDetail', { challengeId: item.id });
    } else if (item.status === 'upcoming') {
      navigation.navigate('UpcomingDetail', { challengeId: item.id });
    } else {
      navigation.navigate('PastDetail', { challengeId: item.id });
    }
  };

  const renderItem = ({ item }: { item: Challenge }) => (
    <TouchableOpacity style={styles.card} onPress={() => handlePress(item)} activeOpacity={0.7}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.type === 'team' ? 'Team' : 'Individual'}</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc}>{item.description}</Text>
      <Text style={styles.meta}>
        {item.durationDays} days · {item.startLabel} → {item.endLabel}
      </Text>

      {tab === 'current' && item.joined && (
        <View style={styles.joinedIndicator}>
          <Text style={styles.joinedText}>Joined ✓</Text>
        </View>
      )}
      {tab === 'current' && !item.joined && (
        <TouchableOpacity
          style={styles.joinBtn}
          onPress={() => { handleJoin(item.id); navigation.navigate('ChallengeDetail', { challengeId: item.id }); }}
        >
          <Text style={styles.joinBtnText}>Join</Text>
        </TouchableOpacity>
      )}
      {tab === 'upcoming' && !item.joined && (
        <TouchableOpacity style={styles.joinBtn} onPress={() => handleJoin(item.id)}>
          <Text style={styles.joinBtnText}>Join</Text>
        </TouchableOpacity>
      )}
      {tab === 'upcoming' && item.joined && (
        <View style={styles.joinedIndicator}>
          <Text style={styles.joinedText}>Joined ✓</Text>
        </View>
      )}
      {tab === 'past' && item.resultSummary && (
        <Text style={styles.result}>{item.resultSummary}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Challenges</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['current', 'upcoming', 'past'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.empty}>No {tab} challenges</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7', paddingTop: 60 },
  header: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 20, marginBottom: 12 },
  tabs: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 16,
    backgroundColor: '#e8e8e8', borderRadius: 10, padding: 3,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, color: '#888', fontWeight: '500' },
  tabTextActive: { color: '#1a1a2e', fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  badge: {
    alignSelf: 'flex-start', backgroundColor: '#F0EAFF',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#6C47FF' },
  title: { fontSize: 17, fontWeight: '700', color: '#1a1a2e', marginBottom: 6 },
  desc: { fontSize: 14, color: '#666', marginBottom: 8, lineHeight: 20 },
  meta: { fontSize: 13, color: '#999', marginBottom: 12 },
  joinBtn: {
    backgroundColor: '#FF6B4A', paddingVertical: 12, borderRadius: 10, alignItems: 'center',
  },
  joinBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  joinedIndicator: {
    backgroundColor: '#E8F5E9', paddingVertical: 10, borderRadius: 10, alignItems: 'center',
  },
  joinedText: { color: '#2E7D32', fontSize: 14, fontWeight: '600' },
  result: { fontSize: 13, color: '#6C47FF', fontWeight: '500', marginTop: 4 },
  empty: { textAlign: 'center', color: '#aaa', fontSize: 15, marginTop: 40 },
});
