import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Dimensions, Linking,
} from 'react-native';
import { BLOG_ARTICLES, BLOG_CATEGORIES, BlogArticle } from '../data/blogs';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

export default function ProgramsScreen() {
  const [tab, setTab] = useState<'library' | 'offerings'>('library');

  const featured = BLOG_ARTICLES.filter((a) => a.category === 'Featured');
  const categories = BLOG_CATEGORIES.filter((c) => c !== 'Featured');

  const openArticle = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const renderFeaturedCard = (article: BlogArticle) => (
    <TouchableOpacity
      key={article.id}
      style={styles.featuredCard}
      onPress={() => openArticle(article.url)}
      activeOpacity={0.8}
    >
      <View style={[styles.featuredImage, { backgroundColor: article.color }]}>
        <Text style={styles.articleBadge}>{article.type === 'video' ? 'Video' : 'Article'}</Text>
        <Text style={styles.featuredEmoji}>{article.emoji}</Text>
      </View>
      <Text style={styles.featuredTitle} numberOfLines={2}>{article.title}</Text>
      <Text style={styles.featuredSub} numberOfLines={2}>{article.subtitle}</Text>
    </TouchableOpacity>
  );

  const renderSmallCard = (article: BlogArticle) => (
    <TouchableOpacity
      key={article.id}
      style={styles.smallCard}
      onPress={() => openArticle(article.url)}
      activeOpacity={0.8}
    >
      <View style={[styles.smallImage, { backgroundColor: article.color }]}>
        <Text style={styles.articleBadgeSmall}>{article.type === 'video' ? 'Video' : 'Article'}</Text>
        <Text style={styles.smallEmoji}>{article.emoji}</Text>
      </View>
      <Text style={styles.smallTitle} numberOfLines={2}>{article.title}</Text>
      <Text style={styles.smallSub} numberOfLines={2}>{article.subtitle}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brandIcon}>❤️</Text>
        <Text style={styles.brandName}>StepUp</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'library' && styles.tabActive]}
          onPress={() => setTab('library')}
        >
          <Text style={[styles.tabText, tab === 'library' && styles.tabTextActive]}>Library</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'offerings' && styles.tabActive]}
          onPress={() => setTab('offerings')}
        >
          <Text style={[styles.tabText, tab === 'offerings' && styles.tabTextActive]}>Offerings</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {tab === 'library' ? (
          <>
            {/* Featured Content */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Featured Content</Text>
              <Text style={styles.sectionSub}>Curated Health Content for you</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredScroll}
              pagingEnabled
              snapToInterval={width - 48}
              decelerationRate="fast"
            >
              {featured.map(renderFeaturedCard)}
            </ScrollView>

            {/* Category sections */}
            {categories.map((cat) => {
              const articles = BLOG_ARTICLES.filter((a) => a.category === cat);
              if (articles.length === 0) return null;
              return (
                <View key={cat}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catTitle}>{cat}</Text>
                    <Text style={styles.viewMore}>View More</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.catScroll}
                  >
                    {articles.map(renderSmallCard)}
                  </ScrollView>
                </View>
              );
            })}
          </>
        ) : (
          /* Offerings tab — simple list */
          <View style={styles.offeringsWrap}>
            <Text style={styles.sectionTitle}>Wellness Offerings</Text>
            <Text style={styles.offeringSub}>Company-provided programs and discounts</Text>
            {BLOG_ARTICLES.slice(0, 6).map((article) => (
              <TouchableOpacity
                key={article.id}
                style={styles.offeringCard}
                onPress={() => openArticle(article.url)}
              >
                <View style={[styles.offeringIcon, { backgroundColor: article.color }]}>
                  <Text style={styles.offeringEmoji}>{article.emoji}</Text>
                </View>
                <View style={styles.offeringInfo}>
                  <Text style={styles.offeringTitle}>{article.title}</Text>
                  <Text style={styles.offeringSub2}>{article.subtitle}</Text>
                </View>
                <Text style={styles.offeringArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 56 },
  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12,
  },
  brandIcon: { fontSize: 22, marginRight: 8 },
  brandName: { fontSize: 20, fontWeight: '700', color: '#1a1a2e' },
  // Tabs
  tabs: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 16,
    borderWidth: 1, borderColor: '#e8e8e8', borderRadius: 10, overflow: 'hidden',
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { backgroundColor: '#fff', borderBottomWidth: 2, borderBottomColor: '#FF6B4A' },
  tabText: { fontSize: 14, color: '#888', fontWeight: '500' },
  tabTextActive: { color: '#1a1a2e', fontWeight: '600' },
  scrollContent: { paddingBottom: 32 },
  // Section
  sectionHeader: { paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e' },
  sectionSub: { fontSize: 13, color: '#888', marginTop: 2 },
  // Featured
  featuredScroll: { paddingHorizontal: 20 },
  featuredCard: {
    width: width - 64, marginRight: 14, backgroundColor: '#fff',
    borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  featuredImage: {
    height: 180, justifyContent: 'flex-start', alignItems: 'center', padding: 12,
  },
  featuredEmoji: {
    fontSize: 72, marginTop: 20,
  },
  articleBadge: {
    alignSelf: 'flex-start', backgroundColor: '#fff',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
    fontSize: 12, fontWeight: '600', color: '#FF6B4A',
    overflow: 'hidden',
  },
  featuredTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 14, paddingTop: 12 },
  featuredSub: { fontSize: 13, color: '#888', paddingHorizontal: 14, paddingBottom: 14, marginTop: 4 },
  // Category
  catHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, marginTop: 24, marginBottom: 12,
  },
  catTitle: { fontSize: 17, fontWeight: '700', color: '#1a1a2e' },
  viewMore: { fontSize: 13, color: '#888' },
  catScroll: { paddingHorizontal: 20 },
  // Small card
  smallCard: {
    width: CARD_WIDTH, marginRight: 12, backgroundColor: '#fff',
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  smallImage: {
    height: 100, justifyContent: 'flex-start', alignItems: 'center', padding: 10,
  },
  smallEmoji: {
    fontSize: 40, marginTop: 8,
  },
  articleBadgeSmall: {
    alignSelf: 'flex-start', backgroundColor: '#fff',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5,
    fontSize: 11, fontWeight: '600', color: '#FF6B4A',
    overflow: 'hidden',
  },
  smallTitle: { fontSize: 13, fontWeight: '700', color: '#1a1a2e', paddingHorizontal: 10, paddingTop: 8 },
  smallSub: { fontSize: 11, color: '#888', paddingHorizontal: 10, paddingBottom: 10, marginTop: 2 },
  // Offerings
  offeringsWrap: { paddingHorizontal: 20, paddingTop: 8 },
  offeringSub: { fontSize: 13, color: '#888', marginTop: 2, marginBottom: 16 },
  offeringCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fafafa',
    borderRadius: 12, padding: 14, marginBottom: 10,
  },
  offeringIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  offeringEmoji: { fontSize: 22 },
  offeringInfo: { flex: 1 },
  offeringTitle: { fontSize: 14, fontWeight: '600', color: '#333' },
  offeringSub2: { fontSize: 12, color: '#888', marginTop: 2 },
  offeringArrow: { fontSize: 20, color: '#ccc' },
});
