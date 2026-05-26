import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import { USER_KEY } from '../data/seed';
import type { User } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

type Step = 'welcome' | 'goal' | 'stepGoal' | 'privacy';

const GOALS = ['Lose Weight', 'Reduce Belly Fat', 'Gain Muscle', 'Be Fitter'];

export default function OnboardingScreen({ navigation }: Props) {
  const [step, setStep] = useState<Step>('welcome');
  const [goal, setGoal] = useState('');
  const [dailyStepGoal, setDailyStepGoal] = useState('10000');
  const [useAlias, setUseAlias] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [alias, setAlias] = useState('');

  const handleFinish = async () => {
    const user = await getItem<User>(USER_KEY);
    if (user) {
      const updated: User = {
        ...user,
        goal,
        dailyStepGoal: parseInt(dailyStepGoal, 10) || 10000,
        useAlias,
        displayName: displayName || 'User',
        alias: alias || 'Anonymous',
      };
      await setItem(USER_KEY, updated);
    }
    navigation.replace('Main');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {step === 'welcome' && (
          <View style={styles.card}>
            <Text style={styles.emoji}>👋</Text>
            <Text style={styles.heading}>Welcome to StepUp</Text>
            <Text style={styles.body}>
              Let's set up your health profile to personalize your experience.
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep('goal')}>
              <Text style={styles.primaryBtnText}>Proceed</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => setStep('goal')}>
              <Text style={styles.secondaryBtnText}>Skip</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'goal' && (
          <View style={styles.card}>
            <Text style={styles.heading}>Choose Your Goal</Text>
            <Text style={styles.body}>What would you like to achieve?</Text>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.optionBtn, goal === g && styles.optionBtnSelected]}
                onPress={() => setGoal(g)}
              >
                <Text style={[styles.optionText, goal === g && styles.optionTextSelected]}>
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.primaryBtn, !goal && styles.disabledBtn]}
              disabled={!goal}
              onPress={() => setStep('stepGoal')}
            >
              <Text style={styles.primaryBtnText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'stepGoal' && (
          <View style={styles.card}>
            <Text style={styles.heading}>Daily Step Goal</Text>
            <Text style={styles.body}>How many steps do you want to walk each day?</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              value={dailyStepGoal}
              onChangeText={setDailyStepGoal}
              placeholder="10000"
              maxLength={6}
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep('privacy')}>
              <Text style={styles.primaryBtnText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'privacy' && (
          <View style={styles.card}>
            <Text style={styles.heading}>Privacy Preference</Text>
            <Text style={styles.body}>
              How would you like to appear on leaderboards?
            </Text>

            <TouchableOpacity
              style={[styles.optionBtn, !useAlias && styles.optionBtnSelected]}
              onPress={() => setUseAlias(false)}
            >
              <Text style={[styles.optionText, !useAlias && styles.optionTextSelected]}>
                Display Name
              </Text>
            </TouchableOpacity>
            {!useAlias && (
              <TextInput
                style={styles.input}
                placeholder="Enter your display name"
                value={displayName}
                onChangeText={setDisplayName}
              />
            )}

            <TouchableOpacity
              style={[styles.optionBtn, useAlias && styles.optionBtnSelected]}
              onPress={() => setUseAlias(true)}
            >
              <Text style={[styles.optionText, useAlias && styles.optionTextSelected]}>
                Use an Alias
              </Text>
            </TouchableOpacity>
            {useAlias && (
              <TextInput
                style={styles.input}
                placeholder="Enter your alias"
                value={alias}
                onChangeText={setAlias}
              />
            )}

            <TouchableOpacity style={styles.primaryBtn} onPress={handleFinish}>
              <Text style={styles.primaryBtnText}>Finish</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f5f5f7' },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a2e',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: '#FF6B4A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryBtnText: { color: '#888', fontSize: 15 },
  disabledBtn: { opacity: 0.4 },
  optionBtn: {
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  optionBtnSelected: {
    borderColor: '#FF6B4A',
    backgroundColor: '#FFF5F3',
  },
  optionText: { fontSize: 15, color: '#333', textAlign: 'center' },
  optionTextSelected: { color: '#FF6B4A', fontWeight: '600' },
  input: {
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginTop: 8,
    marginBottom: 4,
  },
});
