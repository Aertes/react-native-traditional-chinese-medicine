import { View, Text, StyleSheet } from 'react-native';
import { Radius } from '../../constants/theme';

type Color = 'red' | 'green' | 'amber' | 'blue' | 'gray' | 'purple';

interface BadgeProps {
  label: string;
  color?: Color;
  size?: 'sm' | 'md';
}

const COLOR_MAP: Record<Color, { bg: string; text: string }> = {
  red:    { bg: '#FDECEA', text: '#C0392B' },
  green:  { bg: '#E8F5EE', text: '#1A7A4A' },
  amber:  { bg: '#FEF7E0', text: '#9A7510' },
  blue:   { bg: '#EBF5FB', text: '#2980B9' },
  gray:   { bg: '#F5F5F5', text: '#6C6C70' },
  purple: { bg: '#F4F0FA', text: '#7B5EA7' },
};

export function Badge({ label, color = 'gray', size = 'md' }: BadgeProps) {
  const { bg, text } = COLOR_MAP[color];
  return (
    <View style={[styles.base, { backgroundColor: bg }, size === 'sm' && styles.small]}>
      <Text style={[styles.text, { color: text }, size === 'sm' && styles.textSmall]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  small: { paddingHorizontal: 6, paddingVertical: 2 },
  text: { fontSize: 12, fontWeight: '600' },
  textSmall: { fontSize: 10 },
});
