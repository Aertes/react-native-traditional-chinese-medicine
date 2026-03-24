import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';

interface HerbCategoryProps {
  categories: { label: string; value: string; color: string }[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export function HerbCategory({ categories, activeCategory, onSelectCategory }: HerbCategoryProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {categories.map((cat) => (
        <TouchableOpacity
          key={cat.value}
          style={[
            styles.badge,
            activeCategory === cat.value && styles.badgeActive,
            { backgroundColor: activeCategory === cat.value ? cat.color : '#f0f0f0' },
          ]}
          onPress={() => onSelectCategory(cat.value)}
        >
          <Text
            style={[
              styles.badgeText,
              activeCategory === cat.value && { color: '#fff', fontWeight: '600' },
            ]}
          >
            {cat.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.parchment,
  },
  content: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    marginRight: Spacing.sm,
  },
  badgeActive: {
    elevation: 2,
    shadowColor: Colors.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  badgeText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
});
