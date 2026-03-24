import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

interface LoadingProps {
  size?: 'small' | 'large';
  message?: string;
}

export function Loading({ size = 'large', message }: LoadingProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={Colors.vermilion} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    marginTop: Spacing.md,
    fontSize: 13,
    color: '#999',
  },
});
