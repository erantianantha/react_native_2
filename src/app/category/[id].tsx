import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CampusColors } from '@/constants/colors';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();
  // The [id] in the file name becomes a route parameter: /category/stationery -> id = 'stationery'
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the single matching category, or undefined if the id is unknown.
  const category = categories.find((item) => item.id === id);

  // If this screen was opened directly from a link there is no screen to go back to.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.content}>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.idText}>Category ID: {category.id}</Text>
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Products coming next</Text>
            <Text style={styles.placeholderText}>
              The {category.name} shelf is being stocked. Check back soon!
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🔍</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;.
          </Text>
          <Pressable
            style={styles.backButton}
            onPress={goBack}
            accessibilityRole="button">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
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
    gap: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: CampusColors.primary,
  },
  idText: {
    fontSize: 14,
    color: CampusColors.textMuted,
  },
  placeholderCard: {
    marginTop: 12,
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: CampusColors.border,
    gap: 6,
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: CampusColors.text,
  },
  placeholderText: {
    fontSize: 15,
    lineHeight: 22,
    color: CampusColors.textMuted,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  notFoundIcon: {
    fontSize: 48,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CampusColors.danger,
  },
  notFoundText: {
    fontSize: 15,
    textAlign: 'center',
    color: CampusColors.textMuted,
  },
  backButton: {
    marginTop: 8,
    backgroundColor: CampusColors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: CampusColors.textOnPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
});
