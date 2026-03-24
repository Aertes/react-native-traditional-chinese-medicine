import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Shadow, Radius } from '../../constants/theme';

// ── 自定义 Tab 图标（使用文字符号代替 icon 库）──────
interface TabIconProps {
  symbol: string;
  label: string;
  focused: boolean;
  color: string;
}

function TabIcon({ symbol, label, focused, color }: TabIconProps) {
  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.iconSymbol, { color, fontSize: focused ? 22 : 20 }]}>
        {symbol}
      </Text>
      <Text style={[styles.iconLabel, { color, fontWeight: focused ? '600' : '400' }]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.vermilion,
        tabBarInactiveTintColor: Colors.inkFade,
        tabBarShowLabel: false,
        tabBarStyle: {
          ...styles.tabBar,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          ...Shadow.md,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="⊙" label="首页" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="herbs"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="草" label="药材" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="formula"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="方" label="配方" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="diagnosis"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="✦" label="问诊" focused={focused} color={color} />
          ),
          tabBarIconStyle: styles.diagnosisIcon,
        }}
      />
      <Tabs.Screen
        name="acupoint"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="穴" label="穴位" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon symbol="人" label="我的" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 0,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    gap: 2,
  },
  iconSymbol: {
    lineHeight: 24,
  },
  iconLabel: {
    fontSize: 10,
    letterSpacing: 0.3,
  },
  diagnosisIcon: {
    // AI问诊特殊高亮
    backgroundColor: Colors.vermilion + '15',
    borderRadius: Radius.full,
    padding: 4,
  },
});
