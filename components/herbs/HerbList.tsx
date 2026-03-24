import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import type { Herb } from '../../types';
import { HerbCard } from './HerbCard';

interface HerbListProps {
  herbs: Herb[];
  loading?: boolean;
  onEndReached?: () => void;
}

export function HerbList({ herbs, loading = false, onEndReached }: HerbListProps) {
  const renderItem = ({ item }: { item: Herb }) => <HerbCard herb={item} />;

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>暂无药材</Text>
    </View>
  );

  return (
    <FlatList
      data={herbs}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={renderEmpty}
      scrollEnabled={false}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});
