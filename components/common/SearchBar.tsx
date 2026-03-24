import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

interface SearchBarProps {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  onCancel?: () => void;
}

export function SearchBar({
  placeholder = '搜索',
  value,
  onChangeText,
  onSubmit,
  onCancel,
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Icon name="magnify" size={20} color="#999" style={styles.icon} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#bbb"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        style={styles.input}
      />
      {value && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
          <Icon name="close-circle" size={18} color="#999" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    height: 40,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.ink,
  },
  clearBtn: {
    padding: Spacing.xs,
  },
});
