import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';
import type { Herb } from '../../types';
import { router } from 'expo-router';

const NATURE_COLORS: Record<string, string> = {
  热: '#E74C3C',
  温: '#F39C12',
  微温: '#F0C040',
  平: Colors.jade,
  凉: '#5DADE2',
  微寒: '#85C1E9',
  寒: '#2980B9',
};

interface HerbCardProps {
  herb: Herb;
  variant?: 'default' | 'compact';
}

export function HerbCard({ herb, variant = 'default' }: HerbCardProps) {
  const handlePress = () => {
    router.push(`/herb/${herb.id}` as any);
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={[styles.compactCard, Shadow.soft]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={[styles.natureBadgeSmall, { backgroundColor: NATURE_COLORS[herb.nature] ?? Colors.jade }]}>
          <Text style={styles.natureBadgeText}>{herb.nature}</Text>
        </View>
        <Text style={styles.nameSmall} numberOfLines={1}>{herb.name}</Text>
        <Text style={styles.pinyinSmall}>{herb.pinyin}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, Shadow.soft]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.cardContent}>
        <View style={[styles.natureBadge, { backgroundColor: NATURE_COLORS[herb.nature] ?? Colors.jade }]}>
          <Text style={styles.natureBadgeText}>{herb.nature}</Text>
        </View>
        <View style={styles.textContent}>
          <Text style={styles.name}>{herb.name}</Text>
          <Text style={styles.pinyin}>{herb.pinyin}</Text>
          <View style={styles.flavorContainer}>
            {herb.flavor.slice(0, 2).map((f) => (
              <View key={f} style={styles.flavorTag}>
                <Text style={styles.flavorText}>{f}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.functions} numberOfLines={1}>
            {herb.functions.slice(0, 2).join(' · ')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.jade,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  natureBadge: {
    width: 50,
    height: 50,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  natureBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  textContent: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.ink,
    marginBottom: 2,
  },
  pinyin: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  flavorContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: 6,
  },
  flavorTag: {
    backgroundColor: `${Colors.amber}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  flavorText: {
    fontSize: 11,
    color: Colors.amber,
  },
  functions: {
    fontSize: 12,
    color: '#666',
  },

  // Compact variant
  compactCard: {
    width: 80,
    backgroundColor: '#fff',
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  natureBadgeSmall: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  nameSmall: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.ink,
    marginBottom: 2,
  },
  pinyinSmall: {
    fontSize: 10,
    color: '#999',
  },
});
