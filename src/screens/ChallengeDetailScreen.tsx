import React, { useCallback, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps, NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import { CHALLENGES_KEY, PARTICIPANTS_KEY, USER_KEY, TASKS_KEY, WATER_KEY } from '../data/seed';
import type { Challenge, Participant, User, ChallengeTask, WaterLog } from '../data/types';

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'ChallengeDetail'>;

// Glitter particle component
function GlitterOverlay({ visible }: { visible: boolean }) {
  const particles = useRef(
    Array.from({ length: 30 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * -200,
      size: Math.random() * 8 + 4,
      color: ['#FFD700', '#FF6B4A', '#6C47FF', '#34C759', '#FF9500', '#FF2D55'][Math.floor(Math.random() * 6)],
      delay: Math.random() * 500,
    }))
  ).current;

  const fallAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      fallAnim.setValue(0);
      Animated.timing(fallAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            borderRadius: p.size / 2,
            backgroundColor: p.color,
            opacity: fallAnim.interpolate({
              inputRange: [0, 0.8, 1],
              outputRange: [1, 1, 0],
            }),
            transform: [
              {
                translateY: fallAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 600 + Math.random() * 200],
                }),
              },
              {
                translateX: fallAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, (Math.random() - 0.5) * 100],
                }),
              },
              {
                rotate: fallAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', `${Math.random() * 720}deg`],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

export default function ChallengeDetailScreen({ route }: Props) {
  const { challengeId } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<ChallengeTask[]>([]);
  const [showGlitter, setShowGlitter] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const challenges = await getItem<Challenge[]>(CHALLENGES_KEY);
        const found = challenges?.find((c) => c.id === challengeId) ?? null;
        setChallenge(found);

        const parts = await getItem<Participant[]>(PARTICIPANTS_KEY);
        if (parts) {
          const sorted = [...parts].sort((a, b) => b.totalSteps - a.totalSteps);
          setParticipants(sorted);
        }

        const u = await getItem<User>(USER_KEY);
        setUser(u);

        const allTasks = await getItem<ChallengeTask[]>(TASKS_KEY);
        if (allTasks) {
          setTasks(allTasks.filter((t) => t.challengeId === challengeId));
        }
      })();
    }, [challengeId])
  );

  const handleCompleteTask = async (task: ChallengeTask) => {
    if (task.completed) return;

    // For the "Log Water" task, actually log a glass of water
    if (task.id === 'task-1') {
      const water = await getItem<WaterLog>(WATER_KEY);
      if (water) {
        await setItem(WATER_KEY, { ...water, glasses: water.glasses + 1 });
      }
    }

    // Mark task complete
    const allTasks = await getItem<ChallengeTask[]>(TASKS_KEY);
    if (allTasks) {
      const updated = allTasks.map((t) =>
        t.id === task.id ? { ...t, completed: true } : t
      );
      await setItem(TASKS_KEY, updated);
      setTasks(updated.filter((t) => t.challengeId === challengeId));
    }

    // Add reward to wallet
    if (user) {
      const updatedUser = {
        ...user,
        walletBalance: user.walletBalance + task.rewardEuros,
        totalEarned: user.totalEarned + task.rewardEuros,
      };
      await setItem(USER_KEY, updatedUser);
      setUser(updatedUser);
    }

    // Show glitter!
    setShowGlitter(true);
    setTimeout(() => setShowGlitter(false), 2500);
  };

  if (!challenge) return null;

  const currentUserParticipant = participants.find((p) => p.isCurrentUser);

  const getUserLabel = (participant: Participant): string => {
    if (!participant.isCurrentUser) return participant.name;
    if (!user) return participant.name;
    return user.useAlias ? user.alias : user.displayName;
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.desc}>{challenge.description}</Text>
          <TouchableOpacity
            style={styles.chatBtn}
            onPress={() => navigation.navigate('ChallengeChat', { challengeId, challengeTitle: challenge.title })}
          >
            <Text style={styles.chatBtnText}>💬 Group Chat</Text>
          </TouchableOpacity>
        </View>

        {/* Wallet badge */}
        {user && (
          <View style={styles.walletBadge}>
            <Text style={styles.walletIcon}>💰</Text>
            <Text style={styles.walletText}>Wallet: €{user.walletBalance.toFixed(2)}</Text>
          </View>
        )}

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>Progress</Text>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.min(
                    ((currentUserParticipant?.daysCompleted ?? 0) / challenge.durationDays) * 100,
                    100
                  )}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {currentUserParticipant?.daysCompleted ?? 0} / {challenge.durationDays} days completed
          </Text>
        </View>

        {/* Daily Tasks */}
        {tasks.length > 0 && (
          <View style={styles.tasksCard}>
            <Text style={styles.tasksTitle}>Today's Tasks</Text>
            <Text style={styles.tasksSub}>Complete tasks to earn rewards</Text>
            {tasks.map((task) => (
              <View key={task.id} style={[styles.taskRow, task.completed && styles.taskRowDone]}>
                <View style={styles.taskInfo}>
                  <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>
                    {task.completed ? '✓ ' : ''}{task.title}
                  </Text>
                  <Text style={styles.taskDesc}>{task.description}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.taskBtn, task.completed && styles.taskBtnDone]}
                  onPress={() => handleCompleteTask(task)}
                  disabled={task.completed}
                >
                  <Text style={[styles.taskBtnText, task.completed && styles.taskBtnTextDone]}>
                    {task.completed ? '✓ Done' : `+€${task.rewardEuros}`}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Leaderboard */}
        <View style={styles.leaderboardCard}>
          <Text style={styles.leaderboardTitle}>Leaderboard</Text>
          {participants.map((p, index) => {
            const rank = index + 1;
            const isMe = p.isCurrentUser;
            const medalEmoji = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : null;
            return (
              <View key={p.id} style={[styles.row, isMe && styles.rowHighlight, rank <= 3 && styles.rowTop3]}>
                <View style={styles.rankCol}>
                  {medalEmoji ? (
                    <Text style={styles.medal}>{medalEmoji}</Text>
                  ) : (
                    <Text style={styles.rank}>{rank}</Text>
                  )}
                </View>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{p.avatarSeed}</Text>
                </View>
                <View style={styles.nameCol}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.name, isMe && styles.nameHighlight, rank <= 3 && styles.nameTop3]}>
                      {getUserLabel(p)}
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

      {/* Glitter overlay */}
      <GlitterOverlay visible={showGlitter} />

      {/* Reward toast */}
      {showGlitter && (
        <View style={styles.rewardToast}>
          <Text style={styles.rewardToastText}>🎉 +€1 earned!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  header: { backgroundColor: '#fff', padding: 20, paddingTop: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  desc: { fontSize: 14, color: '#666', lineHeight: 20 },
  chatBtn: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: '#f5f0ff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10,
    marginTop: 12,
  },
  chatBtnText: { fontSize: 14, fontWeight: '600', color: '#6C47FF' },
  // Wallet badge
  walletBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: '#1a1a2e', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    marginHorizontal: 16, marginTop: 12,
  },
  walletIcon: { fontSize: 16, marginRight: 6 },
  walletText: { fontSize: 14, fontWeight: '700', color: '#FFD700' },
  // Progress
  progressCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  progressLabel: {
    fontSize: 14, fontWeight: '600', color: '#888',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12,
  },
  progressBarBg: { height: 10, backgroundColor: '#eee', borderRadius: 5, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: 10, backgroundColor: '#34C759', borderRadius: 5 },
  progressText: { fontSize: 13, color: '#666' },
  // Tasks
  tasksCard: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 16, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  tasksTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
  tasksSub: { fontSize: 13, color: '#888', marginBottom: 16 },
  taskRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  taskRowDone: { opacity: 0.6 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  taskTitleDone: { color: '#2E7D32' },
  taskDesc: { fontSize: 12, color: '#888', marginTop: 2 },
  taskBtn: {
    backgroundColor: '#FF6B4A', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
  },
  taskBtnDone: { backgroundColor: '#E8F5E9' },
  taskBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  taskBtnTextDone: { color: '#2E7D32' },
  // Leaderboard
  leaderboardCard: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 32, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  leaderboardTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  rowHighlight: {
    backgroundColor: '#F5F0FF', marginHorizontal: -12, paddingHorizontal: 12,
    borderRadius: 10, borderBottomWidth: 0,
  },
  rowTop3: {
    backgroundColor: '#FFFBEB', marginHorizontal: -12, paddingHorizontal: 12,
    borderRadius: 10, borderBottomWidth: 0, marginBottom: 4,
  },
  rankCol: { width: 32 },
  rank: { fontSize: 15, fontWeight: '600', color: '#999' },
  medal: { fontSize: 20 },
  rankTop: { color: '#FF6B4A' },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8E0FF',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarText: { fontSize: 13, fontWeight: '700', color: '#6C47FF' },
  nameCol: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '600', color: '#333' },
  nameHighlight: { color: '#6C47FF' },
  nameTop3: { fontWeight: '700' },
  youBadge: {
    backgroundColor: '#6C47FF', paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, marginLeft: 8,
  },
  youBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  steps: { fontSize: 13, color: '#888', marginTop: 2 },
  // Reward toast
  rewardToast: {
    position: 'absolute', top: 80, alignSelf: 'center',
    backgroundColor: '#1a1a2e', paddingHorizontal: 24, paddingVertical: 14,
    borderRadius: 30, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 10,
  },
  rewardToastText: { color: '#FFD700', fontSize: 18, fontWeight: '700' },
});
