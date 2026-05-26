import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Switch, Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import {
  USER_KEY, PARTICIPANTS_KEY, CHALLENGES_KEY,
  CALORIES_KEY, ACTIVITIES_KEY, COMMUNITY_KEY,
} from '../data/seed';
import type { User, Participant, Challenge, CalorieLog, Activity, CommunityPost } from '../data/types';
import { ACTIVITY_FACTORS } from '../data/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'ActivityLogger'>;

const TYPES: Array<{ key: Activity['type']; label: string; emoji: string }> = [
  { key: 'run', label: 'Run', emoji: '🏃' },
  { key: 'cycle', label: 'Cycle', emoji: '🚴' },
  { key: 'trek', label: 'Trek', emoji: '🥾' },
  { key: 'hike', label: 'Hike', emoji: '⛰️' },
  { key: 'walk', label: 'Walk', emoji: '🚶' },
];

export default function ActivityLoggerScreen({ navigation }: Props) {
  const [activityType, setActivityType] = useState<Activity['type']>('walk');
  const [duration, setDuration] = useState('30');
  const [distance, setDistance] = useState('2');
  const [shareToCommunity, setShareToCommunity] = useState(true);

  const handleSave = async () => {
    const durationMin = parseInt(duration, 10) || 0;
    const distanceKm = parseFloat(distance) || 0;
    if (durationMin === 0 && distanceKm === 0) {
      Alert.alert('Enter duration or distance');
      return;
    }

    const factors = ACTIVITY_FACTORS[activityType];
    const steps = Math.round(distanceKm * factors.stepsPerKm);
    const calories = Math.round(durationMin * factors.caloriesPerMin);
    const today = new Date().toISOString().split('T')[0];

    const activity: Activity = {
      id: `act-${Date.now()}`,
      type: activityType,
      durationMin,
      distanceKm,
      steps,
      calories,
      date: today,
    };

    // Save activity
    const activities = (await getItem<Activity[]>(ACTIVITIES_KEY)) || [];
    activities.unshift(activity);
    await setItem(ACTIVITIES_KEY, activities);

    // Update user totalSteps
    const user = await getItem<User>(USER_KEY);
    if (user) {
      await setItem(USER_KEY, { ...user, totalSteps: user.totalSteps + steps });
    }

    // Update participant
    const participants = await getItem<Participant[]>(PARTICIPANTS_KEY);
    if (participants) {
      const updated = participants.map((p) =>
        p.isCurrentUser
          ? { ...p, totalSteps: p.totalSteps + steps, daysCompleted: p.daysCompleted + 1 }
          : p
      );
      await setItem(PARTICIPANTS_KEY, updated);
    }

    // Update calories burned
    const calLog = await getItem<CalorieLog>(CALORIES_KEY);
    if (calLog && calLog.date === today) {
      await setItem(CALORIES_KEY, { ...calLog, burned: calLog.burned + calories });
    }

    // Advance daysCompleted on joined current challenges (same as v1)
    const challenges = await getItem<Challenge[]>(CHALLENGES_KEY);
    if (challenges) {
      // no-op beyond participant update — daysCompleted is on participant
    }

    // Share to community
    if (shareToCommunity && user) {
      const posts = (await getItem<CommunityPost[]>(COMMUNITY_KEY)) || [];
      const displayLabel = user.useAlias ? user.alias : user.displayName;
      const newPost: CommunityPost = {
        id: `post-${Date.now()}`,
        authorName: displayLabel || 'You',
        avatarSeed: 'YO',
        activityType,
        summary: `Logged a ${durationMin}min ${activityType}${distanceKm > 0 ? ` · ${distanceKm}km` : ''} — ${steps.toLocaleString()} steps, ${calories} cal burned.`,
        timeLabel: 'Just now',
        cheers: 0,
        cheeredByMe: false,
      };
      posts.unshift(newPost);
      await setItem(COMMUNITY_KEY, posts);
    }

    navigation.goBack();
  };

  const factors = ACTIVITY_FACTORS[activityType];
  const previewSteps = Math.round((parseFloat(distance) || 0) * factors.stepsPerKm);
  const previewCal = Math.round((parseInt(duration, 10) || 0) * factors.caloriesPerMin);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Log Activity</Text>

      {/* Type picker */}
      <View style={styles.typeRow}>
        {TYPES.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.typeBtn, activityType === t.key && styles.typeBtnActive]}
            onPress={() => setActivityType(t.key)}
          >
            <Text style={styles.typeEmoji}>{t.emoji}</Text>
            <Text style={[styles.typeLabel, activityType === t.key && styles.typeLabelActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Duration */}
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Duration (min)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={duration}
          onChangeText={setDuration}
          placeholder="30"
        />
      </View>

      {/* Distance */}
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Distance (km)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={distance}
          onChangeText={setDistance}
          placeholder="2.0"
        />
      </View>

      {/* Preview */}
      <View style={styles.previewCard}>
        <Text style={styles.previewTitle}>Estimated</Text>
        <Text style={styles.previewValue}>{previewSteps.toLocaleString()} steps · {previewCal} cal</Text>
      </View>

      {/* Share toggle */}
      <View style={styles.shareRow}>
        <Text style={styles.shareLabel}>Share to Community</Text>
        <Switch
          value={shareToCommunity}
          onValueChange={setShareToCommunity}
          trackColor={{ true: '#FF6B4A' }}
        />
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Activity</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  content: { padding: 24, paddingTop: 60 },
  header: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', marginBottom: 24 },
  typeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  typeBtn: {
    alignItems: 'center', padding: 10, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#e0e0e0', flex: 1, marginHorizontal: 3,
  },
  typeBtnActive: { borderColor: '#FF6B4A', backgroundColor: '#FFF5F3' },
  typeEmoji: { fontSize: 24, marginBottom: 4 },
  typeLabel: { fontSize: 11, color: '#666' },
  typeLabelActive: { color: '#FF6B4A', fontWeight: '600' },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    fontSize: 16, borderWidth: 1, borderColor: '#e8e8e8',
  },
  previewCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    alignItems: 'center', marginBottom: 20,
  },
  previewTitle: { fontSize: 12, color: '#888', marginBottom: 4 },
  previewValue: { fontSize: 18, fontWeight: '700', color: '#6C47FF' },
  shareRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 24,
  },
  shareLabel: { fontSize: 15, color: '#333' },
  saveBtn: {
    backgroundColor: '#FF6B4A', paddingVertical: 16, borderRadius: 12, alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
