import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors } from '@/constants/colors';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      {imageFailed ? (
        <View style={[styles.image, styles.imageFallback]}>
          <Text style={styles.imageFallbackText}>No image</Text>
        </View>
      ) : (
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          accessibilityLabel={product.name}
          onError={() => setImageFailed(true)}
        />
      )}

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addButtonText}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CampusColors.border,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: CampusColors.border,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageFallbackText: {
    color: CampusColors.textMuted,
    fontWeight: '600',
  },
  body: {
    padding: 10,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: CampusColors.text,
    lineHeight: 19,
    minHeight: 38, // room for 2 lines so cards in a row line up
  },
  quantity: {
    fontSize: 12,
    color: CampusColors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: CampusColors.primary,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: CampusColors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  addButtonPressed: {
    backgroundColor: '#DCEBEE',
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: CampusColors.primary,
  },
});
