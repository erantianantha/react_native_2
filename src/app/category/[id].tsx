import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import StatusMessage from '@/components/StatusMessage';
import { CampusColors } from '@/constants/colors';
import { toCategory, type Category, type CategoryRow } from '@/types/category';
import { toProduct, type Product, type ProductRow } from '@/types/product';

import { supabase, supabaseConfigError } from '../../../utils/supabase';

// Everything loaded for ONE route id. Tagging the result with forId lets the
// screen ignore data that belongs to the previous category.
type CategoryResult = {
  forId: string;
  category: Category | null; // null = no category with this id
  products: Product[];
  error: string | null; // request failure message
};

// A grid cell is either a real product or a layout-only spacer (never stored in the database).
type GridCell = Product | { id: string; isSpacer: true };

export default function CategoryScreen() {
  const router = useRouter();
  // The [id] in the file name becomes a route parameter: /category/3 -> id = '3'
  const { id } = useLocalSearchParams<{ id: string }>();
  const routeId = String(id ?? '');
  // Database ids are positive whole numbers; anything else can't be a category.
  const isValidId = /^\d+$/.test(routeId);

  const [result, setResult] = useState<CategoryResult | null>(null);

  // Runs on mount AND whenever the route id changes (dependency array).
  useEffect(() => {
    const client = supabase;
    if (!client || !isValidId) return;

    // Cleared in the cleanup: a slow response for an old id is thrown away.
    let isActive = true;

    const loadCategory = async () => {
      const categoryId = Number(routeId);

      // The two queries don't depend on each other, so run them at the same time.
      const [categoryResponse, productsResponse] = await Promise.all([
        client.from('category').select('id, name, image').eq('id', categoryId).maybeSingle(),
        client
          .from('products')
          .select('id, name, image, quantity, price, category_id')
          .eq('category_id', categoryId) // filtered by the server, not in the app
          .order('id', { ascending: true }),
      ]);

      if (!isActive) return;

      const error = categoryResponse.error ?? productsResponse.error;
      const categoryRow = categoryResponse.data as CategoryRow | null;
      const productRows = (productsResponse.data ?? []) as ProductRow[];

      setResult({
        forId: routeId,
        category: categoryRow ? toCategory(categoryRow) : null,
        products: productRows.map(toProduct),
        error: error ? error.message : null,
      });
    };

    loadCategory();

    return () => {
      isActive = false;
    };
  }, [routeId, isValidId]);

  // Only use a result that belongs to the CURRENT id. When the id changes, the old
  // category and products are dropped immediately and the screen shows loading again.
  const current = result?.forId === routeId ? result : null;

  // Placeholder only: there is no cart in this project.
  const handleAdd = (product: Product) => {
    Alert.alert(
      'Cart coming soon',
      `${product.name} (₹${product.price}) can't be added yet — the cart is coming soon.`
    );
  };

  // If this screen was opened directly from a link there is no screen to go back to.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // ---- 1. Not configured -------------------------------------------------
  if (supabaseConfigError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <StatusMessage tone="error" icon="⚠️" title="App not configured" message={supabaseConfigError} />
        </View>
      </SafeAreaView>
    );
  }

  // ---- 2. Category not found (bad id format, or no row with this id) --------
  if (!isValidId || (current && !current.error && !current.category)) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundIcon}>🧭</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            There is no CampusStore category with ID &quot;{routeId || 'unknown'}&quot;. It may have
            been removed or the link is wrong.
          </Text>
          <Pressable style={styles.backButton} onPress={goBack} accessibilityRole="button">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ---- 3. Loading -----------------------------------------------------------
  if (!current) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Loading…' }} />
        <View style={styles.centered}>
          <StatusMessage loading title="Loading products…" message="Fetching the latest shelf." />
        </View>
      </SafeAreaView>
    );
  }

  // ---- 4. Request failed ----------------------------------------------------
  if (current.error || !current.category) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <StatusMessage
            tone="error"
            icon="⚠️"
            title="Couldn't load this category"
            message={current.error ?? 'Something went wrong.'}
          />
          <Pressable style={styles.backButton} onPress={goBack} accessibilityRole="button">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ---- 5. Valid category: products grid, or the empty message ----------------
  const { category, products } = current;

  // Odd number of products: add ONE empty layout cell so the last card keeps half width.
  const gridData: GridCell[] =
    products.length % 2 === 1 ? [...products, { id: 'layout-spacer', isSpacer: true }] : products;

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={gridData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          'isSpacer' in item ? (
            <View style={styles.gridItem} />
          ) : (
            <View style={styles.gridItem}>
              <ProductCard product={item} onAdd={handleAdd} />
            </View>
          )
        }
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{category.name}</Text>
            {/* products.length, not gridData.length: the spacer is not a product */}
            <Text style={styles.countText}>
              {products.length} {products.length === 1 ? 'item' : 'items'} on the shelf
            </Text>
          </View>
        }
        ListEmptyComponent={
          <StatusMessage
            icon="📦"
            title="Nothing on this shelf yet"
            message={`${category.name} is a real category, but it has no products right now. Check back after the next restock.`}
          />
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
    alignItems: 'stretch',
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
    gap: 12,
  },
  gridItem: {
    flex: 1, // both columns share the row equally (the spacer keeps an odd last card at half width)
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
    lineHeight: 22,
    textAlign: 'center',
    color: CampusColors.textMuted,
  },
  backButton: {
    alignSelf: 'center',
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
