import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getItem, setItem } from '../storage';
import { PROGRAMS_KEY } from '../data/seed';
import type { Program } from '../data/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ProgramDetail'>;

export default function ProgramDetailScreen({ route }: Props) {
  const { programId } = route.params;
  const [program, setProgram] = useState<Program | null>(null);

  useFocusEffect(
    useCallback(() => {
      getItem<Program[]>(PROGRAMS_KEY).then((data) => {
        const found = data?.find((p) => p.id === programId) ?? null;
        setProgram(found);
      });
    }, [programId])
  );

  const handleToggle = async () => {
    if (!program) return;
    const programs = await getItem<Program[]>(PROGRAMS_KEY);
    if (!programs) return;
    const updated = programs.map((p) =>
      p.id === programId ? { ...p, enrolled: !p.enrolled } : p
    );
    await setItem(PROGRAMS_KEY, updated);
    setProgram({ ...program, enrolled: !program.enrolled });
  };

  if (!program) return null;

  const actionLabel = program.kind === 'offer'
    ? (program.enrolled ? 'Saved ✓' : 'Redeem')
    : (program.enrolled ? 'Enrolled ✓' : 'Enroll');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.provider}>{program.provider}</Text>
        <Text style={styles.title}>{program.title}</Text>
        <Text style={styles.length}>{program.lengthLabel}</Text>
        <Text style={styles.detail}>{program.detail}</Text>
        <TouchableOpacity
          style={[styles.btn, program.enrolled && styles.btnDone]}
          onPress={handleToggle}
        >
          <Text style={[styles.btnText, program.enrolled && styles.btnTextDone]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  content: { padding: 20, paddingTop: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  provider: { fontSize: 13, color: '#888', marginBottom: 4 },
  title: { fontSize: 22, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  length: { fontSize: 14, color: '#6C47FF', fontWeight: '500', marginBottom: 16 },
  detail: { fontSize: 15, color: '#444', lineHeight: 22, marginBottom: 24 },
  btn: {
    backgroundColor: '#FF6B4A', paddingVertical: 16, borderRadius: 12, alignItems: 'center',
  },
  btnDone: { backgroundColor: '#E8F5E9' },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  btnTextDone: { color: '#2E7D32' },
});
