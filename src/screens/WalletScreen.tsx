import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getItem, setItem } from '../storage';
import { USER_KEY, REWARDS_KEY } from '../data/seed';
import type { User, Reward } from '../data/types';

export default function WalletScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setUser(await getItem<User>(USER_KEY));
        const r = await getItem<Reward[]>(REWARDS_KEY);
        if (r) setRewards(r);
      })();
    }, [])
  );

  const handleRedeem = async (reward: Reward) => {
    if (!user) return;
    if (user.walletBalance < reward.costEuros) {
      Alert.alert('Not enough balance', `You need €${reward.costEuros} but have €${user.walletBalance}.`);
      return;
    }
    Alert.alert(
      'Redeem Reward',
      `Spend €${reward.costEuros} for "${reward.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          onPress: async () => {
            const updatedUser = { ...user, walletBalance: user.walletBalance - reward.costEuros };
            await setItem(USER_KEY, updatedUser);
            setUser(updatedUser);

            const updatedRewards = rewards.map((r) =>
              r.id === reward.id ? { ...r, redeemed: true } : r
            );
            await setItem(REWARDS_KEY, updatedRewards);
            setRewards(updatedRewards);

            Alert.alert('🎉 Redeemed!', `Your ${reward.title} has been redeemed. Check your email!`);
          },
        },
      ]
    );
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Your Wallet</Text>
        <Text style={styles.balanceAmount}>€{user.walletBalance.toFixed(2)}</Text>
        <Text style={styles.balanceSub}>Total earned: €{user.totalEarned.toFixed(2)}</Text>
      </View>

      {/* How it works */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>How it works</Text>
        <Text style={styles.infoText}>
          Complete daily tasks in your challenges to earn euros. Redeem your balance for Amazon gift cards below.
        </Text>
      </View>

      {/* Rewards */}
      <Text style={styles.sectionTitle}>Redeem Rewards</Text>
      {rewards.map((reward) => (
        <View key={reward.id} style={styles.rewardCard}>
          <Text style={styles.rewardEmoji}>{reward.emoji}</Text>
          <View style={styles.rewardInfo}>
            <Text style={styles.rewardTitle}>{reward.title}</Text>
            <Text style={styles.rewardDesc}>{reward.description}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.redeemBtn,
              user.walletBalance < reward.costEuros && styles.redeemBtnDisabled,
              reward.redeemed && styles.redeemBtnDone,
            ]}
            onPress={() => handleRedeem(reward)}
            disabled={reward.redeemed}
          >
            <Text style={[
              styles.redeemBtnText,
              reward.redeemed && styles.redeemBtnTextDone,
            ]}>
              {reward.redeemed ? '✓ Done' : `€${reward.costEuros}`}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingTop: 16 },
  // Balance
  balanceCard: {
    backgroundColor: '#1a1a2e', borderRadius: 20, padding: 28, alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: { fontSize: 14, color: '#aaa', marginBottom: 8 },
  balanceAmount: { fontSize: 42, fontWeight: '800', color: '#fff' },
  balanceSub: { fontSize: 13, color: '#888', marginTop: 8 },
  // Info
  infoCard: {
    backgroundColor: '#FFF9E6', borderRadius: 14, padding: 16, marginBottom: 20,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: '#B8860B', marginBottom: 4 },
  infoText: { fontSize: 13, color: '#8B6914', lineHeight: 19 },
  // Section
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 14 },
  // Reward card
  rewardCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fafafa',
    borderRadius: 14, padding: 16, marginBottom: 12,
  },
  rewardEmoji: { fontSize: 32, marginRight: 14 },
  rewardInfo: { flex: 1 },
  rewardTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a2e' },
  rewardDesc: { fontSize: 12, color: '#888', marginTop: 2 },
  redeemBtn: {
    backgroundColor: '#FF6B4A', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10,
  },
  redeemBtnDisabled: { opacity: 0.4 },
  redeemBtnDone: { backgroundColor: '#E8F5E9' },
  redeemBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  redeemBtnTextDone: { color: '#2E7D32' },
});
