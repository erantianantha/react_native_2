import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { CampusColors } from '@/constants/colors';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const router = useRouter();
  // The [id] in the file name becomes a route parameter: /category/stationery -> id = 'stationery'
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns the single matching category, or undefined if the id is unknown.
  const category = categories.find((item) => item.id === id);

  // filter returns every product linked to this category (possibly none).
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only: there is no cart in this project.
  const handleAdd = (product: Product) => {
    Alert.alert(
      'Cart coming soon',
      `${product.name} (₹${product.price}) can't be added yet — the cart is coming soon.`
    );
  };

  // If this screen was opened directly from a link there is no screen to go back to.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Case 1: the id does not match any category -> "not found" view.
  if (!category) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🧭</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            There is no CampusStore category with ID &quot;{id ?? 'unknown'}&quot;. It may have
            been renamed or the link is wrong.
          </Text>
          <Pressable style={styles.backButton} onPress={goBack} accessibilityRole="button">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Case 2 and 3: a real category, with products (grid) or without (ListEmptyComponent).
  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            <ProductCard product={item} onAdd={handleAdd} />
          </View>
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{category.name}</Text>
            <Text style={styles.countText}>
              {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on the
              shelf
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Nothing on this shelf yet</Text>
            <Text style={styles.emptyText}>
              {category.name} is a real category, but it has no products right now. Check back
              after the next restock.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CampusColors.background,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  header: {
    marginBottom: 12,
    gap: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: CampusColors.primary,
  },
  countText: {
    fontSize: 14,
    color: CampusColors.textMuted,
  },
  row: {
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 14,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: CampusColors.border,
    padding: 24,
    marginTop: 8,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: CampusColors.text,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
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
    lineHeight: 22,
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
