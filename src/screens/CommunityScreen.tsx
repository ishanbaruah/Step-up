import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, KeyboardAvoidingView, Platform, Image, ScrollView, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { getItem, setItem } from '../storage';
import { COMMUNITY_KEY, USER_KEY } from '../data/seed';
import type { CommunityPost, User } from '../data/types';

const ACTIVITY_LABELS: Record<string, string> = {
  run: 'Running', cycle: 'Cycling', trek: 'Trekking', hike: 'Hiking', walk: 'Walking',
};

function EventsTab() {
  const [registered, setRegistered] = useState(false);

  const handleRegister = () => {
    setRegistered(true);
    Alert.alert('🎉 Registered!', 'You\'re signed up for the Miro x Kiro Hackathon. See you there!');
  };

  return (
    <ScrollView contentContainerStyle={evtStyles.container} showsVerticalScrollIndicator={false}>
      {/* Event Card */}
      <View style={evtStyles.card}>
        {/* Poster area */}
        <View style={evtStyles.poster}>
          <Text style={evtStyles.posterSubtitle}>Miro x Kiro hackathon</Text>
          <Text style={evtStyles.posterTitle}>BUILDING TODAY TO{'\n'}PITCH (A BETTER){'\n'}TOMORROW</Text>
          <Text style={evtStyles.posterDate}>26 May 2026 | 12:00 – 17:30</Text>
          <View style={evtStyles.locationBadge}>
            <Text style={evtStyles.locationText}>📍 Amsterdam</Text>
          </View>
          <View style={evtStyles.logosRow}>
            <Text style={evtStyles.logoText}>miro</Text>
            <Text style={evtStyles.logoText}>KIRO</Text>
            <Text style={evtStyles.logoTextSmall}>powered by AWS</Text>
          </View>
        </View>

        {/* Details */}
        <View style={evtStyles.details}>
          <Text style={evtStyles.detailTitle}>Miro x Kiro Hackathon</Text>
          <Text style={evtStyles.detailMeta}>📅 26 May 2026 · 12:00 – 17:30</Text>
          <Text style={evtStyles.detailMeta}>📍 Amsterdam, Netherlands</Text>
          <Text style={evtStyles.detailDesc}>
            Join us for an exciting hackathon where teams collaborate using Miro boards and Kiro AI to build innovative wellness solutions. Network with fellow developers, pitch your ideas, and win prizes!
          </Text>

          <View style={evtStyles.highlights}>
            <View style={evtStyles.highlightItem}>
              <Text style={evtStyles.highlightEmoji}>👥</Text>
              <Text style={evtStyles.highlightText}>Team collaboration</Text>
            </View>
            <View style={evtStyles.highlightItem}>
              <Text style={evtStyles.highlightEmoji}>🏆</Text>
              <Text style={evtStyles.highlightText}>Prizes for winners</Text>
            </View>
            <View style={evtStyles.highlightItem}>
              <Text style={evtStyles.highlightEmoji}>🍕</Text>
              <Text style={evtStyles.highlightText}>Food & drinks</Text>
            </View>
            <View style={evtStyles.highlightItem}>
              <Text style={evtStyles.highlightEmoji}>🎤</Text>
              <Text style={evtStyles.highlightText}>Pitch to judges</Text>
            </View>
          </View>

          {!registered ? (
            <TouchableOpacity style={evtStyles.registerBtn} onPress={handleRegister}>
              <Text style={evtStyles.registerBtnText}>Register Now</Text>
            </TouchableOpacity>
          ) : (
            <View style={evtStyles.registeredBadge}>
              <Text style={evtStyles.registeredText}>✓ You're registered!</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const evtStyles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  poster: {
    backgroundColor: '#FFD600', padding: 24, paddingBottom: 20,
  },
  posterSubtitle: { fontSize: 16, color: '#333', marginBottom: 4 },
  posterTitle: { fontSize: 24, fontWeight: '900', color: '#000', lineHeight: 30, marginBottom: 12 },
  posterDate: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 12 },
  locationBadge: {
    alignSelf: 'flex-start', backgroundColor: '#4ADE80', borderRadius: 16,
    paddingHorizontal: 12, paddingVertical: 6, marginBottom: 16,
  },
  locationText: { fontSize: 13, fontWeight: '600', color: '#000' },
  logosRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  logoText: { fontSize: 16, fontWeight: '800', color: '#333' },
  logoTextSmall: { fontSize: 11, color: '#555' },
  details: { padding: 20 },
  detailTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', marginBottom: 10 },
  detailMeta: { fontSize: 14, color: '#666', marginBottom: 4 },
  detailDesc: { fontSize: 14, color: '#555', lineHeight: 21, marginTop: 12, marginBottom: 16 },
  highlights: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  highlightItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f7',
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  highlightEmoji: { fontSize: 16, marginRight: 6 },
  highlightText: { fontSize: 12, color: '#555', fontWeight: '500' },
  registerBtn: {
    backgroundColor: '#FF6B4A', paddingVertical: 16, borderRadius: 14, alignItems: 'center',
  },
  registerBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  registeredBadge: {
    backgroundColor: '#E8F5E9', paddingVertical: 16, borderRadius: 14, alignItems: 'center',
  },
  registeredText: { color: '#2E7D32', fontSize: 16, fontWeight: '700' },
});

export default function CommunityScreen() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [tab, setTab] = useState<'social' | 'events'>('social');
  const [showComposer, setShowComposer] = useState(false);
  const [composeType, setComposeType] = useState('walk');
  const [composeNote, setComposeNote] = useState('');
  const [composeImage, setComposeImage] = useState<string | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      getItem<CommunityPost[]>(COMMUNITY_KEY).then((data) => {
        if (data) setPosts(data);
      });
    }, [])
  );

  const handleCheer = async (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id !== postId) return p;
      return {
        ...p,
        cheeredByMe: !p.cheeredByMe,
        cheers: p.cheeredByMe ? p.cheers - 1 : p.cheers + 1,
      };
    });
    setPosts(updated);
    await setItem(COMMUNITY_KEY, updated);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setComposeImage(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    const user = await getItem<User>(USER_KEY);
    const displayLabel = user?.useAlias ? user.alias : user?.displayName || 'You';
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorName: displayLabel,
      avatarSeed: 'YO',
      activityType: composeType,
      summary: composeNote || `Shared a ${ACTIVITY_LABELS[composeType] || composeType} workout.`,
      timeLabel: 'Just now',
      cheers: 0,
      cheeredByMe: false,
      imageUri: composeImage,
    };
    const updated = [newPost, ...posts];
    setPosts(updated);
    await setItem(COMMUNITY_KEY, updated);
    setComposeNote('');
    setComposeImage(undefined);
    setShowComposer(false);
  };

  const renderPost = ({ item }: { item: CommunityPost }) => {
    const activityLabel = ACTIVITY_LABELS[item.activityType] || item.activityType;
    return (
      <View style={styles.postCard}>
        {/* Author header */}
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.avatarSeed}</Text>
          </View>
          <View style={styles.authorInfo}>
            <Text style={styles.authorLine}>
              <Text style={styles.authorName}>{item.authorName}</Text>
              {' '}shared a {activityLabel} workout
              {item.distanceLabel ? ` of ${item.distanceLabel} km` : ''}
            </Text>
            <Text style={styles.timeLabel}>{item.timeLabel}</Text>
          </View>
        </View>

        {/* Stats + Map area */}
        {item.imageUri ? (
          <View>
            <Image
              source={{ uri: item.imageUri }}
              style={styles.fullImage}
              resizeMode="cover"
            />
            {item.summary ? (
              <Text style={styles.captionText}>{item.summary}</Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.statsArea}>
            <View style={styles.statsLeft}>
              {item.durationLabel && (
                <View style={styles.statBlock}>
                  <Text style={styles.statIcon}>⏱</Text>
                  <Text style={styles.statLabel}>DURATION</Text>
                  <Text style={styles.statValue}>{item.durationLabel}</Text>
                  <Text style={styles.statUnit}>HH:MM:SS</Text>
                </View>
              )}
              {item.paceLabel && (
                <View style={styles.statBlock}>
                  <Text style={styles.statIcon}>⚡</Text>
                  <Text style={styles.statLabel}>AVERAGE PACE</Text>
                  <Text style={styles.statValue}>{item.paceLabel}</Text>
                  <Text style={styles.statUnit}>MIN/KM</Text>
                </View>
              )}
              {item.distanceLabel && (
                <View style={styles.statBlock}>
                  <Text style={styles.statIcon}>📍</Text>
                  <Text style={styles.statLabel}>DISTANCE</Text>
                  <Text style={styles.statValue}>{item.distanceLabel}</Text>
                  <Text style={styles.statUnit}>KM</Text>
                </View>
              )}
            </View>
            <View style={styles.mapPlaceholder}>
              <View style={styles.mapBadge}>
                <Text style={styles.mapBadgeText}>{activityLabel}</Text>
              </View>
              <Text style={styles.mapEmoji}>🗺️</Text>
            </View>
          </View>
        )}

        {/* Like / actions row */}
        <View style={styles.likeSection}>
          <View style={styles.likeTextRow}>
            <Text style={styles.likeEmoji}>🙂</Text>
            <Text style={styles.likeLabel}>
              {item.cheers > 0 ? `${item.cheers} likes` : 'Be the first one to like this'}
            </Text>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleCheer(item.id)}>
              <Text style={[styles.actionIcon, item.cheeredByMe && styles.actionIconActive]}>
                {item.cheeredByMe ? '👍' : '👍'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionIcon}>💬</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionIcon}>↗️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.brandIcon}>❤️</Text>
          <Text style={styles.brandName}>StepUp</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'social' && styles.tabActive]}
          onPress={() => setTab('social')}
        >
          <Text style={[styles.tabText, tab === 'social' && styles.tabTextActive]}>Social</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'events' && styles.tabActive]}
          onPress={() => setTab('events')}
        >
          <Text style={[styles.tabText, tab === 'events' && styles.tabTextActive]}>Events</Text>
        </TouchableOpacity>
      </View>

      {tab === 'social' ? (
        <>
          <FlatList
            data={posts}
            keyExtractor={(item) => item.id}
            renderItem={renderPost}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
          {/* FAB to compose */}
          <TouchableOpacity style={styles.fab} onPress={() => setShowComposer(true)}>
            <Text style={styles.fabText}>✏️</Text>
          </TouchableOpacity>
        </>
      ) : (
        <EventsTab />
      )}

      {/* Composer Modal */}
      <Modal visible={showComposer} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Share Activity</Text>

            {/* Activity type */}
            <View style={styles.typeRow}>
              {Object.entries(ACTIVITY_LABELS).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.typeChip, composeType === key && styles.typeChipActive]}
                  onPress={() => setComposeType(key)}
                >
                  <Text style={[styles.typeChipText, composeType === key && styles.typeChipTextActive]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Note */}
            <TextInput
              style={styles.noteInput}
              placeholder="What did you do? Add a note..."
              value={composeNote}
              onChangeText={setComposeNote}
              multiline
            />

            {/* Image picker */}
            <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImage}>
              <Text style={styles.imagePickerText}>
                {composeImage ? '✓ Photo added' : '📷 Add Photo'}
              </Text>
            </TouchableOpacity>
            {composeImage && (
              <Image source={{ uri: composeImage }} style={styles.previewImage} />
            )}

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setShowComposer(false); setComposeImage(undefined); }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.postBtn} onPress={handlePost}>
                <Text style={styles.postBtnText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 56 },
  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginBottom: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  brandIcon: { fontSize: 22, marginRight: 8 },
  brandName: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  // Tabs
  tabs: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 12,
    borderWidth: 1, borderColor: '#e8e8e8', borderRadius: 10, overflow: 'hidden',
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: '#FF6B4A' },
  tabText: { fontSize: 14, color: '#888', fontWeight: '500' },
  tabTextActive: { color: '#1a1a2e', fontWeight: '600' },
  list: { paddingBottom: 80 },
  // Post card
  postCard: {
    borderBottomWidth: 8, borderBottomColor: '#f5f5f5',
  },
  authorRow: {
    flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 12,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#f0e6ff',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarText: { fontSize: 14, fontWeight: '700', color: '#6C47FF' },
  authorInfo: { flex: 1 },
  authorLine: { fontSize: 14, color: '#333', lineHeight: 20 },
  authorName: { fontWeight: '700', color: '#FF6B4A' },
  timeLabel: { fontSize: 12, color: '#aaa', marginTop: 2 },
  // Stats area
  statsArea: {
    flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 16,
  },
  statsLeft: { flex: 1, justifyContent: 'center' },
  statBlock: { marginBottom: 16 },
  statIcon: { fontSize: 18, marginBottom: 2 },
  statLabel: { fontSize: 10, color: '#999', letterSpacing: 0.5, fontWeight: '500' },
  statValue: { fontSize: 18, fontWeight: '700', color: '#FF6B4A', marginTop: 2 },
  statUnit: { fontSize: 10, color: '#bbb' },
  mapPlaceholder: {
    width: 160, height: 200, backgroundColor: '#f0f8f0', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  mapBadge: {
    position: 'absolute', top: 10, left: 10, backgroundColor: '#fff',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, zIndex: 1,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  mapBadgeText: { fontSize: 11, fontWeight: '600', color: '#333' },
  mapEmoji: { fontSize: 60 },
  fullImage: {
    width: '100%', height: 250, marginBottom: 4, backgroundColor: '#f0f0f0',
  },
  captionText: {
    fontSize: 14, color: '#333', lineHeight: 20, paddingHorizontal: 16,
    paddingVertical: 10,
  },
  // Like section
  likeSection: { paddingHorizontal: 16, paddingBottom: 12 },
  likeTextRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  likeEmoji: { fontSize: 16, marginRight: 6 },
  likeLabel: { fontSize: 13, color: '#888' },
  actionsRow: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 10,
  },
  actionBtn: { flex: 1, alignItems: 'center' },
  actionIcon: { fontSize: 22, opacity: 0.5 },
  actionIconActive: { opacity: 1 },
  // FAB
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#FF6B4A',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#FF6B4A', shadowOpacity: 0.4, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  fabText: { fontSize: 22 },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 24, paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14, gap: 8 },
  typeChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#e0e0e0',
  },
  typeChipActive: { borderColor: '#FF6B4A', backgroundColor: '#FFF5F3' },
  typeChipText: { fontSize: 13, color: '#666' },
  typeChipTextActive: { color: '#FF6B4A', fontWeight: '600' },
  noteInput: {
    backgroundColor: '#f5f5f7', borderRadius: 12, padding: 14, fontSize: 15,
    minHeight: 80, textAlignVertical: 'top', marginBottom: 12,
  },
  imagePickerBtn: {
    borderWidth: 1, borderColor: '#e0e0e0', borderRadius: 10, borderStyle: 'dashed',
    paddingVertical: 12, alignItems: 'center', marginBottom: 12,
  },
  imagePickerText: { fontSize: 14, color: '#666' },
  previewImage: { width: '100%', height: 150, borderRadius: 12, marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 20 },
  cancelText: { color: '#888', fontSize: 15 },
  postBtn: { backgroundColor: '#FF6B4A', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  postBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
