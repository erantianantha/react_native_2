import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CampusColors } from '@/constants/colors';

type InfoItem = {
  id: string;
  icon: string;
  title: string;
  detail: string;
};

const storeInfo: InfoItem[] = [
  {
    id: 'hours',
    icon: '🕘',
    title: 'Store hours',
    detail: 'Mon–Sat 8 AM – 10 PM · Sunday 10 AM – 6 PM',
  },
  {
    id: 'pickup',
    icon: '🏫',
    title: 'Pickup counters',
    detail: 'Main library foyer, Hostel Block C lobby and the Engineering canteen.',
  },
  {
    id: 'exam',
    icon: '📝',
    title: 'Exam week hours',
    detail: 'The library counter stays open till midnight during end-semester exams.',
  },
  {
    id: 'help',
    icon: '💬',
    title: 'Need something we don’t stock?',
    detail: 'Drop a note at any counter — the student council reviews requests every Friday.',
  },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explore Campus</Text>
        <Text style={styles.subtitle}>
          Where and when to find CampusStore around the university.
        </Text>

        {storeInfo.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardIcon}>{item.icon}</Text>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDetail}>{item.detail}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CampusColors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: CampusColors.primary,
  },
  subtitle: {
    fontSize: 15,
    color: CampusColors.textMuted,
    marginBottom: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: CampusColors.border,
  },
  cardIcon: {
    fontSize: 26,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: CampusColors.text,
  },
  cardDetail: {
    fontSize: 14,
    lineHeight: 20,
    color: CampusColors.textMuted,
  },
});
