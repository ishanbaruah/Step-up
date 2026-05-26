import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';

// TODO: Replace with verified local resources for your region.
// Do not fabricate phone numbers or organisation names.
const SUPPORT_RESOURCES = [
  {
    name: 'Crisis Helpline (placeholder)',
    description: 'General crisis support line.',
    action: 'tel:000000000',
    actionLabel: 'Call',
  },
  {
    name: 'Mental Health Support (placeholder)',
    description: 'Counselling and mental health services.',
    action: 'tel:000000000',
    actionLabel: 'Call',
  },
  {
    name: 'Employee Assistance Program (placeholder)',
    description: 'Confidential support through your employer.',
    action: 'https://example.com',
    actionLabel: 'Open',
  },
];

export default function SupportScreen() {
  const handleAction = (action: string) => {
    Linking.openURL(action).catch(() => {});
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Support</Text>
      <Text style={styles.intro}>
        If you need to talk to someone, these services can help.
      </Text>

      {SUPPORT_RESOURCES.map((r, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.resourceName}>{r.name}</Text>
          <Text style={styles.resourceDesc}>{r.description}</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(r.action)}>
            <Text style={styles.actionBtnText}>{r.actionLabel}</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.disclaimer}>
        These are placeholder resources. Please verify and replace with accurate, region-appropriate contacts before use.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  content: { padding: 24, paddingTop: 60 },
  header: { fontSize: 28, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  intro: { fontSize: 15, color: '#666', lineHeight: 22, marginBottom: 24 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  resourceName: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
  resourceDesc: { fontSize: 14, color: '#666', marginBottom: 12 },
  actionBtn: {
    backgroundColor: '#E8F5E9', paddingVertical: 10, borderRadius: 10, alignItems: 'center',
  },
  actionBtnText: { color: '#2E7D32', fontSize: 15, fontWeight: '600' },
  disclaimer: { fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 16, lineHeight: 18 },
});
