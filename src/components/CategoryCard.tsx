import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors } from '@/constants/colors';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  // If the remote image fails to load (e.g. no network), show the name instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}>
      {imageFailed ? (
        <View style={[styles.image, styles.imageFallback]}>
          <Text style={styles.imageFallbackText}>{category.name}</Text>
        </View>
      ) : (
        <Image
          source={{ uri: category.image }}
          style={styles.image}
          accessibilityIgnoresInvertColors
          onError={() => setImageFailed(true)}
        />
      )}
      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CampusColors.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  cardPressed: {
    opacity: 0.75,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: CampusColors.border,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CampusColors.primary,
    padding: 8,
  },
  imageFallbackText: {
    color: CampusColors.textOnPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: CampusColors.text,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
