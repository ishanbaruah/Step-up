import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Linking,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getItem, setItem } from '../storage';
import {
  USER_KEY, WATER_KEY, SLEEP_KEY, CALORIES_KEY,
  CHALLENGES_KEY, EVENTS_KEY,
} from '../data/seed';
import type { User, WaterLog, SleepLog, CalorieLog, Challenge, WellnessEvent } from '../data/types';
import type { RootStackParamList } from '../navigation/types';
import { BLOG_ARTICLES } from '../data/blogs';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [water, setWater] = useState<WaterLog | null>(null);
  const [sleep, setSleep] = useState<SleepLog | null>(null);
  const [calories, setCalories] = useState<CalorieLog | null>(null);
  const [activeChallenges, setActiveChallenges] = useState<Challenge[]>([]);
  const [events, setEvents] = useState<WellnessEvent[]>([]);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setUser(await getItem<User>(USER_KEY));
        setWater(await getItem<WaterLog>(WATER_KEY));
        setSleep(await getItem<SleepLog>(SLEEP_KEY));
        setCalories(await getItem<CalorieLog>(CALORIES_KEY));
        const challenges = await getItem<Challenge[]>(CHALLENGES_KEY);
        setActiveChallenges(
          (challenges || []).filter((c) => c.status === 'current' && c.joined)
        );
        const evts = await getItem<WellnessEvent[]>(EVENTS_KEY);
        setEvents((evts || []).filter((e) => e.category === 'mental-health').slice(0, 3));
      })();
    }, [])
  );

  if (!user) return null;

  const progress = user.dailyStepGoal > 0 ? Math.min(user.totalSteps / user.dailyStepGoal, 1) : 0;
  const percentage = Math.round(progress * 100);
  const today = new Date();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateLabel = `${dayNames[today.getDay()]}, ${today.getDate()} ${monthNames[today.getMonth()]}`;

  // Fake weekly steps for the bar chart (seeded)
  const weeklySteps = [8200, 6500, 9100, 11200, 7800, 10600, user.totalSteps || 4300];
  const maxStep = Math.max(...weeklySteps, 1);
  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const handleWaterAdd = async () => {
    if (!water) return;
    const updated = { ...water, glasses: water.glasses + 1 };
    setWater(updated);
    await setItem(WATER_KEY, updated);
  };
  const handleWaterRemove = async () => {
    if (!water || water.glasses <= 0) return;
    const updated = { ...water, glasses: water.glasses - 1 };
    setWater(updated);
    await setItem(WATER_KEY, updated);
  };

  const handleSleepChange = async (hours: number) => {
    if (!sleep) return;
    const updated = { ...sleep, hours };
    setSleep(updated);
    await setItem(SLEEP_KEY, updated);
  };

  const handleCalorieAdd = async (amount: number) => {
    if (!calories) return;
    const updated = { ...calories, consumed: calories.consumed + amount };
    setCalories(updated);
    await setItem(CALORIES_KEY, updated);
  };

  // Ring SVG-like rendering with borders
  const ringSize = 120;
  const ringStroke = 14;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.brandIcon}>❤️</Text>
          <Text style={styles.brandName}>StepUp</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.walletBtn} onPress={() => navigation.navigate('Wallet')}>
            <Text style={styles.walletBtnText}>💰 €{user.walletBalance.toFixed(0)}</Text>
          </TouchableOpacity>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarSmallText}>
              {(user.useAlias ? user.alias : user.displayName).charAt(0) || 'U'}
            </Text>
          </View>
        </View>
      </View>

      {/* Date + Summary label */}
      <Text style={styles.dateLabel}>{dateLabel}</Text>
      <Text style={styles.sectionTitle}>Summary</Text>

      {/* Summary Card — Steps Ring + Stats */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          {/* Ring */}
          <View style={styles.ringWrap}>
            <View style={[styles.ringOuter, { width: ringSize, height: ringSize, borderRadius: ringSize / 2 }]}>
              <View style={[styles.ringTrack, { width: ringSize, height: ringSize, borderRadius: ringSize / 2, borderWidth: ringStroke }]} />
              <View
                style={[
                  styles.ringFill,
                  {
                    width: ringSize, height: ringSize, borderRadius: ringSize / 2,
                    borderWidth: ringStroke,
                    borderTopColor: '#FF6B4A',
                    borderRightColor: progress > 0.25 ? '#FF6B4A' : 'transparent',
                    borderBottomColor: progress > 0.5 ? '#FF8A65' : 'transparent',
                    borderLeftColor: progress > 0.75 ? '#FFB74D' : 'transparent',
                    transform: [{ rotate: '-90deg' }],
                  },
                ]}
              />
              <View style={styles.ringCenter}>
                <Text style={styles.ringPercent}>{percentage}%</Text>
              </View>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsCol}>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>👟</Text>
              <View>
                <Text style={styles.statLabel}>Steps Covered</Text>
                <Text style={styles.statValue}>
                  <Text style={styles.statHighlight}>{user.totalSteps.toLocaleString()}</Text>
                  /{user.dailyStepGoal.toLocaleString()}
                </Text>
              </View>
            </View>
            <View style={[styles.statRow, { marginTop: 16 }]}>
              <Text style={styles.statIcon}>🔥</Text>
              <View>
                <Text style={styles.statLabel}>Calories Burned</Text>
                <Text style={styles.statValue}>
                  <Text style={styles.statHighlight}>{calories?.consumed || 0}</Text>
                  /{calories?.target || 2000} Cal
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Trends */}
      <Text style={styles.sectionTitle}>Trends</Text>
      <View style={styles.trendsRow}>
        {/* Avg Steps card with bar chart */}
        <View style={styles.trendCard}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendLabel}>Avg Steps</Text>
            <Text style={styles.trendIcon}>👟</Text>
          </View>
          <Text style={styles.trendValue}>
            {Math.round(weeklySteps.reduce((a, b) => a + b, 0) / 7).toLocaleString()}
            <Text style={styles.trendUnit}>/day ↑</Text>
          </Text>
          {/* Bar chart */}
          <View style={styles.barChart}>
            {weeklySteps.map((s, i) => (
              <View key={i} style={styles.barCol}>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { height: `${(s / maxStep) * 100}%` }]} />
                </View>
                <Text style={styles.barLabel}>{weekDays[i]}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Sleep card */}
        <View style={styles.trendCard}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendLabel}>Avg Sleep</Text>
            <Text style={styles.trendIcon}>😴</Text>
          </View>
          <Text style={styles.trendValue}>
            {sleep?.hours || 0}<Text style={styles.trendUnit}> hrs</Text>
          </Text>
          <View style={styles.sleepPresets}>
            {[5, 6, 7, 8].map((h) => (
              <TouchableOpacity
                key={h}
                style={[styles.sleepBtn, sleep?.hours === h && styles.sleepBtnActive]}
                onPress={() => handleSleepChange(h)}
              >
                <Text style={[styles.sleepBtnText, sleep?.hours === h && styles.sleepBtnTextActive]}>{h}h</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Health Overview — Water + Calories */}
      <Text style={styles.sectionTitle}>Health Overview</Text>
      <View style={styles.trendsRow}>
        {/* Water */}
        <View style={styles.trendCard}>
          <Text style={styles.trendLabel}>Water</Text>
          <Text style={styles.trendValue}>
            {water?.glasses || 0}<Text style={styles.trendUnit}>/{water?.targetGlasses || 8}</Text>
          </Text>
          <View style={styles.glassRow}>
            {Array.from({ length: water?.targetGlasses || 8 }).map((_, i) => (
              <Text key={i} style={[styles.glassDot, i < (water?.glasses || 0) && styles.glassDotFilled]}>●</Text>
            ))}
          </View>
          <View style={styles.waterBtns}>
            <TouchableOpacity style={styles.waterBtn} onPress={handleWaterRemove}>
              <Text style={styles.waterBtnText}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waterBtnAdd} onPress={handleWaterAdd}>
              <Text style={styles.waterBtnAddText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Calories */}
        <View style={styles.trendCard}>
          <Text style={styles.trendLabel}>Calories</Text>
          <Text style={styles.trendValue}>
            {calories?.consumed || 0}<Text style={styles.trendUnit}>/{calories?.target || 2000}</Text>
          </Text>
          {(calories?.burned || 0) > 0 && (
            <Text style={styles.burnedLabel}>🏃 {calories?.burned} burned</Text>
          )}
          <View style={styles.waterBtns}>
            <TouchableOpacity style={styles.waterBtnAdd} onPress={() => handleCalorieAdd(200)}>
              <Text style={styles.waterBtnAddText}>+200</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.waterBtnAdd} onPress={() => handleCalorieAdd(500)}>
              <Text style={styles.waterBtnAddText}>+500</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Active Challenges */}
      <Text style={styles.sectionTitle}>🏆 Active Challenges</Text>
      {activeChallenges.length > 0 ? (
        <View style={styles.challengeSection}>
          {activeChallenges.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.challengeCard}
              onPress={() => navigation.navigate('ChallengeDetail', { challengeId: c.id })}
              activeOpacity={0.8}
            >
              <View style={styles.challengeCardLeft}>
                <Text style={styles.challengeCardTitle}>{c.title}</Text>
                <Text style={styles.challengeCardMeta}>{c.durationDays} days · {c.stepTarget.toLocaleString()} steps/day</Text>
                <View style={styles.challengeProgressRow}>
                  <View style={styles.challengeProgressBg}>
                    <View style={[styles.challengeProgressFill, { width: '40%' }]} />
                  </View>
                  <Text style={styles.challengeProgressLabel}>In progress</Text>
                </View>
              </View>
              <Text style={styles.challengeCardArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <TouchableOpacity style={styles.joinPromptCard} onPress={() => navigation.navigate('Main')}>
          <Text style={styles.joinPromptEmoji}>🏆</Text>
          <Text style={styles.joinPromptText}>Join a challenge to start earning rewards</Text>
          <Text style={styles.joinPromptArrow}>→</Text>
        </TouchableOpacity>
      )}

      {/* Upcoming Events */}
      {events.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          {events.map((e) => (
            <TouchableOpacity
              key={e.id}
              style={styles.eventCard}
              onPress={() => navigation.navigate('EventDetail', { eventId: e.id })}
            >
              <View style={styles.eventLeft}>
                <Text style={styles.eventTitle}>{e.title}</Text>
                <Text style={styles.eventDate}>{e.dateLabel}</Text>
              </View>
              <Text style={styles.eventArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </>
      )}

      {/* Upcoming Events */}
      <Text style={styles.sectionTitle}>Upcoming Events</Text>
      <TouchableOpacity style={styles.eventHighlight} onPress={() => navigation.navigate('Main', { screen: 'Community' } as any)} activeOpacity={0.8}>
        <View style={styles.eventPoster}>
          <Text style={styles.eventPosterSub}>Miro x Kiro hackathon</Text>
          <Text style={styles.eventPosterTitle}>BUILDING TODAY TO PITCH (A BETTER) TOMORROW</Text>
          <Text style={styles.eventPosterDate}>26 May 2026 | 12:00 – 17:30</Text>
          <View style={styles.eventLocationBadge}>
            <Text style={styles.eventLocationText}>📍 Amsterdam</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* From the Library */}
      <Text style={styles.sectionTitle}>From the Library</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.libraryStrip}>
        {BLOG_ARTICLES.slice(0, 5).map((article) => (
          <TouchableOpacity
            key={article.id}
            style={styles.libraryCard}
            onPress={() => Linking.openURL(article.url).catch(() => {})}
            activeOpacity={0.8}
          >
            <View style={[styles.libraryImage, { backgroundColor: article.color }]}>
              <Text style={styles.libraryEmoji}>{article.emoji}</Text>
            </View>
            <Text style={styles.libraryTitle} numberOfLines={2}>{article.title}</Text>
            <Text style={styles.librarySub} numberOfLines={1}>{article.category}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Motivational quote */}
      <View style={styles.quoteCard}>
        <Text style={styles.quoteText}>Sweat now,{'\n'}Shine later.</Text>
      </View>

      {/* Support */}
      <Text style={styles.supportLabel}>Facing issues with your app?</Text>
      <TouchableOpacity style={styles.supportBtn} onPress={() => navigation.navigate('Support')}>
        <Text style={styles.supportBtnText}>Chat with Support</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: { fontSize: 24, marginRight: 8 },
  brandName: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  walletBtn: {
    backgroundColor: '#1a1a2e', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6,
    marginRight: 10,
  },
  walletBtnText: { color: '#FFD700', fontSize: 13, fontWeight: '700' },
  avatarSmall: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#f0e6ff',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarSmallText: { fontSize: 14, fontWeight: '700', color: '#6C47FF' },
  // Date
  dateLabel: { fontSize: 13, color: '#888', paddingHorizontal: 20, marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 20, marginTop: 16, marginBottom: 12 },
  // Summary card
  summaryCard: {
    marginHorizontal: 16, backgroundColor: '#fafafa', borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  ringWrap: { marginRight: 20 },
  ringOuter: { justifyContent: 'center', alignItems: 'center' },
  ringTrack: {
    position: 'absolute', borderColor: '#f0f0f0',
  },
  ringFill: { position: 'absolute' },
  ringCenter: {
    position: 'absolute', justifyContent: 'center', alignItems: 'center',
    width: '100%', height: '100%',
  },
  ringPercent: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  statsCol: { flex: 1 },
  statRow: { flexDirection: 'row', alignItems: 'center' },
  statIcon: { fontSize: 20, marginRight: 10 },
  statLabel: { fontSize: 12, color: '#888' },
  statValue: { fontSize: 15, color: '#666', marginTop: 2 },
  statHighlight: { fontWeight: '700', color: '#FF6B4A', fontSize: 17 },
  // Trends
  trendsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10 },
  trendCard: {
    flex: 1, backgroundColor: '#fafafa', borderRadius: 14, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 4, elevation: 1,
  },
  trendHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  trendLabel: { fontSize: 13, color: '#888', fontWeight: '500' },
  trendIcon: { fontSize: 18 },
  trendValue: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  trendUnit: { fontSize: 13, fontWeight: '400', color: '#888' },
  // Bar chart
  barChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 60, marginTop: 4 },
  barCol: { alignItems: 'center', flex: 1 },
  barBg: { width: 14, height: 50, backgroundColor: '#ffe0d6', borderRadius: 7, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: '#FF6B4A', borderRadius: 7 },
  barLabel: { fontSize: 10, color: '#999', marginTop: 4 },
  // Sleep presets
  sleepPresets: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  sleepBtn: {
    borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 8,
    paddingVertical: 6, paddingHorizontal: 10,
  },
  sleepBtnActive: { borderColor: '#6C47FF', backgroundColor: '#f5f0ff' },
  sleepBtnText: { fontSize: 12, color: '#666' },
  sleepBtnTextActive: { color: '#6C47FF', fontWeight: '600' },
  // Water
  glassRow: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 6 },
  glassDot: { fontSize: 14, color: '#e0e0e0', marginRight: 3 },
  glassDotFilled: { color: '#42A5F5' },
  waterBtns: { flexDirection: 'row', gap: 8, marginTop: 8 },
  waterBtn: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingVertical: 6, paddingHorizontal: 12,
  },
  waterBtnText: { fontSize: 16, color: '#666' },
  waterBtnAdd: {
    backgroundColor: '#FF6B4A', borderRadius: 8,
    paddingVertical: 6, paddingHorizontal: 12,
  },
  waterBtnAddText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  burnedLabel: { fontSize: 12, color: '#FF6B4A', marginBottom: 4 },
  // Active Challenges
  challengeSection: { paddingHorizontal: 16, marginBottom: 8 },
  challengeCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 10,
    borderLeftWidth: 4, borderLeftColor: '#6C47FF',
    shadowColor: '#6C47FF', shadowOpacity: 0.08, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  challengeCardLeft: { flex: 1 },
  challengeCardTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
  challengeCardMeta: { fontSize: 13, color: '#888', marginBottom: 10 },
  challengeProgressRow: { flexDirection: 'row', alignItems: 'center' },
  challengeProgressBg: { flex: 1, height: 6, backgroundColor: '#f0eaff', borderRadius: 3, overflow: 'hidden', marginRight: 10 },
  challengeProgressFill: { height: 6, backgroundColor: '#6C47FF', borderRadius: 3 },
  challengeProgressLabel: { fontSize: 11, color: '#6C47FF', fontWeight: '600' },
  challengeCardArrow: { fontSize: 24, color: '#ccc', marginLeft: 8 },
  joinPromptCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
    backgroundColor: '#f5f0ff', borderRadius: 14, padding: 16, marginBottom: 8,
    borderWidth: 1, borderColor: '#e8e0ff',
  },
  joinPromptEmoji: { fontSize: 24, marginRight: 12 },
  joinPromptText: { flex: 1, fontSize: 14, color: '#6C47FF', fontWeight: '500' },
  joinPromptArrow: { fontSize: 18, color: '#6C47FF' },
  // Events
  eventCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
    backgroundColor: '#fafafa', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  eventLeft: { flex: 1 },
  eventTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
  eventDate: { fontSize: 12, color: '#888', marginTop: 2 },
  eventArrow: { fontSize: 22, color: '#ccc' },
  // Events
  eventHighlight: {
    marginHorizontal: 16, borderRadius: 16, overflow: 'hidden', marginBottom: 12,
  },
  eventPoster: {
    backgroundColor: '#FFD600', padding: 20,
  },
  eventPosterSub: { fontSize: 13, color: '#333', marginBottom: 2 },
  eventPosterTitle: { fontSize: 18, fontWeight: '900', color: '#000', lineHeight: 23, marginBottom: 8 },
  eventPosterDate: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 8 },
  eventLocationBadge: {
    alignSelf: 'flex-start', backgroundColor: '#4ADE80', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  eventLocationText: { fontSize: 12, fontWeight: '600', color: '#000' },
  // Library strip
  libraryStrip: { paddingLeft: 16, marginBottom: 16 },
  libraryCard: {
    width: 140, marginRight: 12, backgroundColor: '#fff', borderRadius: 14,
    overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  libraryImage: {
    height: 80, justifyContent: 'center', alignItems: 'center',
  },
  libraryEmoji: { fontSize: 36 },
  libraryTitle: { fontSize: 12, fontWeight: '600', color: '#1a1a2e', paddingHorizontal: 10, paddingTop: 8 },
  librarySub: { fontSize: 11, color: '#888', paddingHorizontal: 10, paddingBottom: 10, marginTop: 2 },
  // Quote
  quoteCard: { paddingHorizontal: 20, marginTop: 20 },
  quoteText: { fontSize: 28, fontWeight: '300', color: '#e0e0e0', lineHeight: 36 },
  // Support
  supportLabel: { fontSize: 14, color: '#666', paddingHorizontal: 20, marginTop: 20 },
  supportBtn: {
    alignSelf: 'flex-start', marginLeft: 20, marginTop: 8,
    borderWidth: 1, borderColor: '#ddd', borderRadius: 10,
    paddingVertical: 10, paddingHorizontal: 16,
  },
  supportBtnText: { fontSize: 14, color: '#333' },
});
