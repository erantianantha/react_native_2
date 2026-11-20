import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CampusColors } from '@/constants/colors';

export default function HomeScreen() {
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

        {/* Search area (uncontrolled for now) */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search notebooks, snacks, bottles..."
          placeholderTextColor={CampusColors.textMuted}
        />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionIntro}>
          Everything a student needs between lectures, labs and late-night study sessions —
          stationery, snacks, study gear, bottles and room essentials, all from the campus store.
        </Text>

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
  searchInput: {
    backgroundColor: CampusColors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: CampusColors.text,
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
