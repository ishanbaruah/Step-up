import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export default function AuthScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Text style={styles.logo}>🏃</Text>
        <Text style={styles.title}>StepUp</Text>
        <Text style={styles.subtitle}>Workplace Wellness</Text>
      </View>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.replace('Onboarding')}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Sign in with SSO</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 64,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#FF6B4A',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
