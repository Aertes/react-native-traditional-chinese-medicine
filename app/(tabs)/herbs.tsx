import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';
import type { HerbCategory } from '../../types';

const CATEGORIES: { label: string; value: string; color: string }[] = [
  { label: '全部', value: 'all', color: Colors.ink },
  { label: '补虚药', value: '补虚药', color: Colors.jade },
  { label: '清热药', value: '清热药', color: '#2980B9' },
  { label: '解表药', value: '解表药', color: Colors.amber },
  { label: '活血化瘀', value: '活血化瘀药', color: Colors.vermilion },
  { label: '理气药', value: '理气药', color: '#8E44AD' },
];

const NATURE_COLORS: Record<string, string> = {
  热: '#E74C3C', 温: '#F39C12', 微温: '#F0C040',
  平: Colors.jade, 凉: '#5DADE2', 微寒: '#85C1E9', 寒: '#2980B9',
};

// Mock 数据（实际从 API / SQLite 获取）
const HERBS_MOCK = [
  { id: '1', name: '人参', pinyin: 'rén shēn', category: '补虚药', nature: '温', flavor: ['甘', '微苦'], functions: ['大补元气', '复脉固脱', '补脾益肺'], meridians: ['脾', '肺', '心', '肾'] },
  { id: '2', name: '黄芪', pinyin: 'huáng qí', category: '补虚药', nature: '微温', flavor: ['甘'], functions: ['补气升阳', '固表止汗', '利尿消肿'], meridians: ['脾', '肺'] },
  { id: '3', name: '当归', pinyin: 'dāng guī', category: '补虚药', nature: '温', flavor: ['甘', '辛'], functions: ['补血活血', '调经止痛', '润肠通便'], meridians: ['肝', '心', '脾'] },
  { id: '4', name: '黄连', pinyin: 'huáng lián', category: '清热药', nature: '寒', flavor: ['苦'], functions: ['清热燥湿', '泻火解毒'], meridians: ['心', '脾', '胃', '肝', '胆', '大肠'] },
  { id: '5', name: '柴胡', pinyin: 'chái hú', category: '解表药', nature: '微寒', flavor: ['辛', '苦'], functions: ['疏散退热', '疏肝解郁', '升举阳气'], meridians: ['肝', '胆', '肺'] },
  { id: '6', name: '川芎', pinyin: 'chuān xiōng', category: '活血化瘀药', nature: '温', flavor: ['辛'], functions: ['活血行气', '祛风止痛'], meridians: ['肝', '胆', '心包'] },
];

export default function HerbsScreen() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = HERBS_MOCK.filter(h => {
    const matchesCategory = activeCategory === 'all' || h.category === activeCategory;
    const matchesQuery = !query || h.name.includes(query) || h.pinyin.includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const renderHerb = useCallback(({ item }: { item: typeof HERBS_MOCK[0] }) => (
    <TouchableOpacity
      style={styles.herbCard}
      onPress={() => router.push(`/herb/${item.id}` as any)}
      activeOpacity={0.8}
    >
      <View style={[styles.natureCircle, { backgroundColor: NATURE_COLORS[item.nature] ?? Colors.jade }]}>
        <Text style={styles.natureText}>{item.nature}</Text>
      </View>
      <View style={styles.herbBody}>
        <View style={styles.herbHeader}>
          <Text style={styles.herbName}>{item.name}</Text>
          <Text style={styles.herbPinyin}>{item.pinyin}</Text>
        </View>
        <View style={styles.flavors}>
          {item.flavor.map(f => (
            <View key={f} style={styles.flavorTag}>
              <Text style={styles.flavorText}>{f}</Text>
            </View>
          ))}
          <Text style={styles.meridianText}>归 {item.meridians.slice(0, 3).join('、')}经</Text>
        </View>
        <Text style={styles.functions} numberOfLines={1}>
          {item.functions.join(' · ')}
        </Text>
      </View>
    </TouchableOpacity>
  ), []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* 顶部 */}
      <View style={styles.topBar}>
        <Text style={styles.title}>药材库</Text>
        <Text style={styles.count}>{filtered.length} 味</Text>
      </View>

      {/* 搜索框 */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="搜索药材名、拼音…"
          placeholderTextColor={Colors.inkFade}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 分类 */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={i => i.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catChip, activeCategory === item.value && { backgroundColor: item.color }]}
            onPress={() => setActiveCategory(item.value)}
          >
            <Text style={[styles.catLabel, activeCategory === item.value && { color: Colors.white }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        style={styles.catRow}
      />

      {/* 列表 */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={renderHerb}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>未找到相关药材</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.parchment },
  topBar: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingTop: Spacing.sm, paddingBottom: Spacing.md },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink },
  count: { fontSize: 13, color: Colors.inkFade },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  searchIcon: { fontSize: 18, color: Colors.inkFade, marginRight: Spacing.sm },
  searchInput: { flex: 1, fontSize: 14, color: Colors.ink },
  clearBtn: { fontSize: 14, color: Colors.inkFade, paddingLeft: Spacing.sm },
  catRow: { flexGrow: 0, marginBottom: Spacing.sm },
  catList: { paddingHorizontal: Spacing.base, gap: Spacing.sm },
  catChip: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    backgroundColor: Colors.white,
    borderWidth: 1, borderColor: Colors.mistDark,
  },
  catLabel: { fontSize: 12, color: Colors.inkLight, fontWeight: '500' },
  list: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: 100 },
  herbCard: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    ...Shadow.sm,
  },
  natureCircle: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md, marginTop: 2,
  },
  natureText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  herbBody: { flex: 1 },
  herbHeader: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm, marginBottom: 6 },
  herbName: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  herbPinyin: { fontSize: 12, color: Colors.inkFade },
  flavors: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 6, alignItems: 'center' },
  flavorTag: { backgroundColor: Colors.mist, borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  flavorText: { fontSize: 11, color: Colors.inkLight },
  meridianText: { fontSize: 11, color: Colors.jade },
  functions: { fontSize: 13, color: Colors.inkFade },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: Colors.inkFade, fontSize: 14 },
});
