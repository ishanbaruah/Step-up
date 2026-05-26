import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem } from '../storage';
import { EVENTS_KEY } from '../data/seed';
import type { WellnessEvent } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

export default function EventDetailScreen({ route }: Props) {
  const { eventId } = route.params;
  const [event, setEvent] = useState<WellnessEvent | null>(null);
  const [interested, setInterested] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getItem<WellnessEvent[]>(EVENTS_KEY).then((events) => {
        const found = events?.find((e) => e.id === eventId) ?? null;
        setEvent(found);
      });
    }, [eventId])
  );

  if (!event) return null;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{event.category}</Text>
        </View>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.date}>{event.dateLabel}</Text>
        <Text style={styles.desc}>{event.description}</Text>
        <TouchableOpacity
          style={[styles.btn, interested && styles.btnActive]}
          onPress={() => setInterested(!interested)}
        >
          <Text style={[styles.btnText, interested && styles.btnTextActive]}>
            {interested ? '✓ Interested' : 'Interested?'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7', padding: 24, paddingTop: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  badge: {
    alignSelf: 'flex-start', backgroundColor: '#E8F5E9',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 12,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#2E7D32' },
  title: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  date: { fontSize: 14, color: '#888', marginBottom: 16 },
  desc: { fontSize: 15, color: '#444', lineHeight: 22, marginBottom: 24 },
  btn: {
    borderWidth: 1.5, borderColor: '#6C47FF', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center',
  },
  btnActive: { backgroundColor: '#6C47FF' },
  btnText: { fontSize: 16, fontWeight: '600', color: '#6C47FF' },
  btnTextActive: { color: '#fff' },
});
