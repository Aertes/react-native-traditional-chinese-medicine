import { View, Text, StyleSheet, TouchableOpacity, Animated, useEffect } from 'react-native';
import { Colors, Spacing, Radius } from '../../constants/theme';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  onHide?: () => void;
}

export function Toast({ visible, message, type = 'info', duration = 2000, onHide }: ToastProps) {
  const opacity = new Animated.Value(visible ? 1 : 0);

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => onHide?.());
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const colors = {
    success: Colors.jade,
    error: Colors.vermilion,
    warning: Colors.amber,
    info: Colors.jade,
  };

  const icons = {
    success: 'check-circle',
    error: 'alert-circle',
    warning: 'alert',
    info: 'information',
  };

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View style={[styles.toast, { backgroundColor: colors[type] }]}>
        <Icon name={icons[type]} size={20} color="#fff" />
        <Text style={styles.message}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    zIndex: 999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    gap: Spacing.md,
  },
  message: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
});
