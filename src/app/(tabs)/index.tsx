import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import StatusMessage from '@/components/StatusMessage';
import { CampusColors } from '@/constants/colors';
import { toCategory, type Category, type CategoryRow } from '@/types/category';

import { supabase, supabaseConfigError } from '../../../utils/supabase';

export default function HomeScreen() {
  // Controlled input: the TextInput always shows what is stored in searchQuery.
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

  // Live categories from Supabase. If configuration is missing we start in the error state.
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(supabase !== null);
  const [errorMessage, setErrorMessage] = useState<string | null>(supabaseConfigError);

  // Runs once when Home mounts (empty dependency array).
  useEffect(() => {
    const client = supabase;
    if (!client) return; // not configured: the error message is already in state

    // Set to false in the cleanup so a late response can't update an unmounted screen.
    let isActive = true;

    const loadCategories = async () => {
      // Ask only for the columns the card needs.
      const { data, error } = await client
        .from('category')
        .select('id, name, image')
        .order('id', { ascending: true });

      if (!isActive) return;

      if (error) {
        setErrorMessage(`Could not load categories: ${error.message}`);
      } else {
        const rows = (data ?? []) as CategoryRow[];
        setCategories(rows.map(toCategory));
      }
      setIsLoading(false);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  // Navigation happens only when a card is pressed, so router.push lives in the callback.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header: app identity */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTitles}>
            <Text style={styles.appName}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <View style={styles.openBadge}>
            <Text style={styles.openBadgeText}>Open till 10 PM</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>Delivering to North Campus · Hostel Block C</Text>
        </View>

        {/* Search area: controlled by searchQuery state */}
        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor={CampusColors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Search CampusStore"
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}>
              <Text style={styles.clearButtonText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {trimmedQuery.length > 0 && (
          <View style={styles.searchPreview}>
            <Text style={styles.searchPreviewText}>
              Searching for: <Text style={styles.searchPreviewQuery}>{trimmedQuery}</Text>
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionIntro}>
          Everything a student needs between lectures, labs and late-night study sessions —
          stationery, snacks, study gear, bottles and room essentials, all from the campus store.
        </Text>

        {isLoading ? (
          <StatusMessage loading title="Loading categories…" message="Fetching the latest catalogue." />
        ) : errorMessage ? (
          <StatusMessage tone="error" icon="⚠️" title="Couldn't load categories" message={errorMessage} />
        ) : categories.length === 0 ? (
          <StatusMessage
            icon="🗂️"
            title="No categories yet"
            message="The campus store hasn't published any categories. Check back soon."
          />
        ) : (
          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
            ))}
          </View>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Exam week tip</Text>
          <Text style={styles.infoText}>
            Stock up on highlighters and sticky notes before the library gets crowded.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CampusColors.background,
  },
  header: {
    backgroundColor: CampusColors.primary,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitles: {
    flex: 1,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: CampusColors.textOnPrimary,
  },
  tagline: {
    fontSize: 15,
    color: CampusColors.accent,
    marginTop: 2,
  },
  openBadge: {
    backgroundColor: CampusColors.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  openBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: CampusColors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationIcon: {
    fontSize: 14,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: CampusColors.textOnPrimary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CampusColors.surface,
    borderRadius: 12,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: CampusColors.text,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CampusColors.border,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: CampusColors.text,
  },
  searchPreview: {
    backgroundColor: '#FDEFD9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchPreviewText: {
    fontSize: 14,
    color: CampusColors.text,
  },
  searchPreviewQuery: {
    fontWeight: '700',
    color: CampusColors.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CampusColors.text,
  },
  sectionIntro: {
    fontSize: 15,
    lineHeight: 22,
    color: CampusColors.textMuted,
  },
  infoCard: {
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: CampusColors.accent,
    gap: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: CampusColors.primary,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    color: CampusColors.text,
  },
});
