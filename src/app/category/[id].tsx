import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can't be added yet — the cart is coming soon.`);
  };

  // If this screen was opened directly from a link there is no screen to go back to.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.countText}>
            {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on the shelf
          </Text>

          <View style={styles.productGrid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard product={product} onAdd={handleAdd} />
              </View>
            ))}
          </View>
        </ScrollView>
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
  countText: {
    fontSize: 14,
    color: CampusColors.textMuted,
    marginBottom: 8,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 14,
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
