import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';

const { width } = Dimensions.get('window');

// ── 数据 ──────────────────────────────────────────
const QUICK_ACTIONS = [
  { icon: '草', label: '药材库', route: '/(tabs)/herbs', color: Colors.jade, bg: '#E8F5EE' },
  { icon: '方', label: '配方库', route: '/(tabs)/formula', color: Colors.amber, bg: '#FEF7E0' },
  { icon: '✦', label: 'AI问诊', route: '/(tabs)/diagnosis', color: Colors.vermilion, bg: '#FDECEA' },
  { icon: '穴', label: '穴位图', route: '/(tabs)/acupoint', color: '#7B5EA7', bg: '#F0EAF8' },
];

const DAILY_HERBS = [
  { name: '人参', nature: '温', flavor: '甘、微苦', function: '大补元气，复脉固脱', category: '补虚药' },
  { name: '黄芪', nature: '温', flavor: '甘', function: '补气升阳，固表止汗', category: '补虚药' },
  { name: '当归', nature: '温', flavor: '甘、辛', function: '补血活血，调经止痛', category: '补虚药' },
];

const SEASONAL_TIP = {
  season: '春季',
  title: '春季养肝护脾',
  content: '春属木，与肝相应。春季应顺应阳气升发，疏肝理气，适当食用绿色蔬菜，少酸多甘以养脾气。',
  color: Colors.jade,
};

// ── 组件 ──────────────────────────────────────────
export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 顶部 Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>岐黄之道</Text>
            <Text style={styles.subtitle}>传承千年的中医智慧</Text>
          </View>
          <TouchableOpacity style={styles.avatar}>
            <Text style={styles.avatarText}>医</Text>
          </TouchableOpacity>
        </View>

        {/* 搜索栏 */}
        <TouchableOpacity style={styles.searchBar} activeOpacity={0.8}>
          <Text style={styles.searchIcon}>⌕</Text>
          <Text style={styles.searchPlaceholder}>搜索药材、配方、穴位…</Text>
        </TouchableOpacity>

        {/* 快捷入口 */}
        <View style={styles.quickActions}>
          {QUICK_ACTIONS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.quickBtn, { backgroundColor: item.bg }]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.75}
            >
              <Text style={[styles.quickIcon, { color: item.color }]}>{item.icon}</Text>
              <Text style={[styles.quickLabel, { color: item.color }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 节气养生卡片 */}
        <View style={[styles.seasonCard, { borderLeftColor: SEASONAL_TIP.color }]}>
          <View style={styles.seasonHeader}>
            <View style={[styles.seasonBadge, { backgroundColor: SEASONAL_TIP.color }]}>
              <Text style={styles.seasonBadgeText}>{SEASONAL_TIP.season}</Text>
            </View>
            <Text style={styles.seasonTitle}>{SEASONAL_TIP.title}</Text>
          </View>
          <Text style={styles.seasonContent}>{SEASONAL_TIP.content}</Text>
        </View>

        {/* 每日药材 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>今日药材</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/herbs')}>
              <Text style={styles.seeAll}>查看全部 →</Text>
            </TouchableOpacity>
          </View>

          {DAILY_HERBS.map((herb) => (
            <TouchableOpacity key={herb.name} style={styles.herbCard} activeOpacity={0.8}>
              {/* 药材色标 */}
              <View style={[styles.herbColorDot, {
                backgroundColor: herb.nature === '温' ? Colors.amber : herb.nature === '寒' ? '#5BC8E8' : Colors.jade
              }]} />
              <View style={styles.herbInfo}>
                <View style={styles.herbNameRow}>
                  <Text style={styles.herbName}>{herb.name}</Text>
                  <View style={styles.herbNatureBadge}>
                    <Text style={styles.herbNatureText}>{herb.nature}性</Text>
                  </View>
                  <View style={styles.herbCategoryBadge}>
                    <Text style={styles.herbCategoryText}>{herb.category}</Text>
                  </View>
                </View>
                <Text style={styles.herbFlavor}>味 {herb.flavor}</Text>
                <Text style={styles.herbFunction}>{herb.function}</Text>
              </View>
              <Text style={styles.herbArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* AI 问诊入口 */}
        <TouchableOpacity
          style={styles.aiCard}
          onPress={() => router.push('/(tabs)/diagnosis')}
          activeOpacity={0.85}
        >
          <View style={styles.aiContent}>
            <Text style={styles.aiTitle}>AI 辅助问诊</Text>
            <Text style={styles.aiDesc}>结合 Claude AI，描述症状获取中医建议</Text>
            <View style={styles.aiButton}>
              <Text style={styles.aiButtonText}>开始问诊 →</Text>
            </View>
          </View>
          <Text style={styles.aiDecor}>✦</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.parchment },
  scroll: { flex: 1 },
  content: { padding: Spacing.base },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  greeting: { fontSize: 26, fontWeight: '700', color: Colors.ink, letterSpacing: 1 },
  subtitle: { fontSize: 13, color: Colors.inkFade, marginTop: 2 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.vermilion,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  avatarText: { color: Colors.white, fontSize: 16, fontWeight: '700' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
    ...Shadow.sm,
  },
  searchIcon: { fontSize: 18, color: Colors.inkFade, marginRight: Spacing.sm },
  searchPlaceholder: { color: Colors.inkFade, fontSize: 14 },

  // Quick Actions
  quickActions: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  quickBtn: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.md,
    borderRadius: Radius.lg, gap: 4,
  },
  quickIcon: { fontSize: 22, fontWeight: '600' },
  quickLabel: { fontSize: 11, fontWeight: '600' },

  // Season Card
  seasonCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.xl,
    borderLeftWidth: 4,
    ...Shadow.sm,
  },
  seasonHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  seasonBadge: { borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  seasonBadgeText: { color: Colors.white, fontSize: 11, fontWeight: '600' },
  seasonTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  seasonContent: { fontSize: 13, color: Colors.inkLight, lineHeight: 20 },

  // Section
  section: { marginBottom: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  seeAll: { fontSize: 13, color: Colors.vermilion },

  // Herb Card
  herbCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  herbColorDot: { width: 10, height: 10, borderRadius: 5, marginRight: Spacing.md },
  herbInfo: { flex: 1 },
  herbNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: 4 },
  herbName: { fontSize: 15, fontWeight: '700', color: Colors.ink },
  herbNatureBadge: {
    backgroundColor: Colors.amberLight + '30',
    borderRadius: Radius.sm,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  herbNatureText: { fontSize: 10, color: Colors.amberDark ?? Colors.amber, fontWeight: '600' },
  herbCategoryBadge: {
    backgroundColor: Colors.mist,
    borderRadius: Radius.sm,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  herbCategoryText: { fontSize: 10, color: Colors.inkFade },
  herbFlavor: { fontSize: 12, color: Colors.inkFade, marginBottom: 2 },
  herbFunction: { fontSize: 13, color: Colors.inkLight },
  herbArrow: { fontSize: 22, color: Colors.inkFade, marginLeft: Spacing.sm },

  // AI Card
  aiCard: {
    backgroundColor: Colors.vermilion,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadow.vermilion,
  },
  aiContent: { flex: 1 },
  aiTitle: { fontSize: 20, fontWeight: '700', color: Colors.white, marginBottom: 6 },
  aiDesc: { fontSize: 13, color: Colors.white + 'CC', marginBottom: Spacing.md, lineHeight: 18 },
  aiButton: {
    backgroundColor: Colors.white + '25',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    alignSelf: 'flex-start',
  },
  aiButtonText: { color: Colors.white, fontWeight: '600', fontSize: 13 },
  aiDecor: { fontSize: 64, color: Colors.white + '20', fontWeight: '700', position: 'absolute', right: 20 },
});
