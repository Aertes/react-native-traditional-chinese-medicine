import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, Radius, Shadow, Spacing } from '../../constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const VARIANT_STYLES: Record<Variant, { container: ViewStyle; text: TextStyle; shadow?: object }> = {
  primary: {
    container: { backgroundColor: Colors.vermilion },
    text: { color: Colors.white },
    shadow: Shadow.vermilion,
  },
  secondary: {
    container: { backgroundColor: Colors.mist, borderWidth: 1, borderColor: Colors.mistDark },
    text: { color: Colors.ink },
  },
  ghost: {
    container: { backgroundColor: Colors.transparent, borderWidth: 1, borderColor: Colors.vermilion },
    text: { color: Colors.vermilion },
  },
  danger: {
    container: { backgroundColor: '#FDECEA', borderWidth: 1, borderColor: Colors.vermilionLight },
    text: { color: Colors.vermilionDark },
  },
};

const SIZE_STYLES: Record<Size, { container: ViewStyle; text: TextStyle }> = {
  sm: { container: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md }, text: { fontSize: 13 } },
  md: { container: { paddingVertical: Spacing.sm + 2, paddingHorizontal: Spacing.base }, text: { fontSize: 15 } },
  lg: { container: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl }, text: { fontSize: 17 } },
};

export function Button({
  label, onPress, variant = 'primary', size = 'md',
  loading, disabled, fullWidth, style, textStyle,
}: ButtonProps) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.base,
        s.container,
        v.container,
        v.shadow,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator size="small" color={(v.text as any).color} />
        : <Text style={[styles.text, s.text, v.text, textStyle]}>{label}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  text: { fontWeight: '600', letterSpacing: 0.3 },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.5 },
});
