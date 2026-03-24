import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';
import { useUserStore } from '../../store/useAppStore';
import type { Herb } from '../../types';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// Mock 数据（实际从 API 获取）
const HERBS_DATA: Record<string, Herb> = {
  '1': {
    id: '1',
    name: '人参',
    latinName: 'Panax ginseng C.A.Meyer',
    pinyin: 'rén shēn',
    alias: ['吉林参', '长白山参'],
    category: '补虚药',
    flavor: ['甘', '微苦'],
    nature: '温',
    meridians: ['脾', '肺', '心', '肾'],
    functions: ['大补元气', '复脉固脱', '补脾益肺'],
    indications: ['脾肺虚弱', '气短倦怠', '脉搏微弱', '脾胃虚弱', '食欲不振'],
    dosage: '6-12g',
    contraindications: ['肝阳上亢', '邪盛而正不虚者慎用'],
    tags: ['补气', '强身', '冬季进补'],
  },
  '2': {
    id: '2',
    name: '黄芪',
    latinName: 'Astragalus propinquus (Schischkin) Hong',
    pinyin: 'huáng qí',
    alias: ['箭芪', '北芪'],
    category: '补虚药',
    flavor: ['甘'],
    nature: '微温',
    meridians: ['脾', '肺'],
    functions: ['补气升阳', '固表止汗', '利尿消肿', '生肌长肉'],
    indications: ['气虚不足', '疲劳无力', '自汗盗汗', '浮肿尿少'],
    dosage: '9-30g',
    contraindications: ['肾虚有火、小便短赤者慎用'],
    tags: ['补气', '增强免疫', '扶正气'],
  },
};

const NATURE_COLORS: Record<string, string> = {
  热: '#E74C3C', 温: '#F39C12', 微温: '#F0C040',
  平: Colors.jade, 凉: '#5DADE2', 微寒: '#85C1E9', 寒: '#2980B9',
};

export default function HerbDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [herb, setHerb] = useState<Herb | null>(null);
  const { isHerbBookmarked, toggleHerbBookmark } = useUserStore();
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (id) {
      // 实际应从 API 获取
      const data = HERBS_DATA[id];
      setHerb(data);
      if (data) {
        setBookmarked(isHerbBookmarked(data.id));
      }
    }
  }, [id]);

  const handleBookmark = () => {
    if (herb) {
      toggleHerbBookmark(herb.id);
      setBookmarked(!bookmarked);
    }
  };

  if (!herb) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text>加载中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* 头部卡片 */}
        <View style={[styles.headerCard, Shadow.soft]}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.herbName}>{herb.name}</Text>
              <Text style={styles.latinName}>{herb.latinName}</Text>
              <Text style={styles.pinyin}>《{herb.pinyin}》</Text>
            </View>
            <View style={[styles.natureBadge, { backgroundColor: NATURE_COLORS[herb.nature] ?? Colors.jade }]}>
              <Text style={styles.natureBadgeText}>{herb.nature}</Text>
            </View>
          </View>

          {/* 别名 */}
          {herb.alias && herb.alias.length > 0 && (
            <View style={styles.aliasSection}>
              <Text style={styles.label}>别名</Text>
              <Text style={styles.aliasText}>{herb.alias.join('、')}</Text>
            </View>
          )}

          {/* 四气五味 */}
          <View style={styles.propertiesGrid}>
            <View style={styles.propertyItem}>
              <Text style={styles.propertyLabel}>性质</Text>
              <Text style={styles.propertyValue}>{herb.nature}</Text>
            </View>
            <View style={styles.propertyItem}>
              <Text style={styles.propertyLabel}>味</Text>
              <Text style={styles.propertyValue}>{herb.flavor.join('、')}</Text>
            </View>
            <View style={styles.propertyItem}>
              <Text style={styles.propertyLabel}>归经</Text>
              <Text style={styles.propertyValue}>{herb.meridians.slice(0, 2).join('、')}</Text>
            </View>
            <View style={styles.propertyItem}>
              <Text style={styles.propertyLabel}>用量</Text>
              <Text style={styles.propertyValue}>{herb.dosage}</Text>
            </View>
          </View>
        </View>

        {/* 主要功效 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>功效</Text>
          <View style={styles.functionsContainer}>
            {herb.functions.map((fn, idx) => (
              <View key={idx} style={[styles.functionBadge, { backgroundColor: `${Colors.jade}20` }]}>
                <Text style={styles.functionText}>{fn}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 主治病症 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>主治</Text>
          {herb.indications.map((ind, idx) => (
            <View key={idx} style={styles.indicationItem}>
              <View style={styles.indicationDot} />
              <Text style={styles.indicationText}>{ind}</Text>
            </View>
          ))}
        </View>

        {/* 用法用量 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>用法用量</Text>
          <View style={[styles.card, { borderLeftColor: Colors.vermilion, borderLeftWidth: 4 }]}>
            <Text style={styles.dosageText}>{herb.dosage}</Text>
            <Text style={styles.dosageNote}>煎服，或入丸散剂</Text>
          </View>
        </View>

        {/* 禁忌 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>禁忌</Text>
          {herb.contraindications.map((contra, idx) => (
            <View key={idx} style={styles.contraItem}>
              <Icon name="alert-circle" size={16} color={Colors.amber} />
              <Text style={styles.contraText}>{contra}</Text>
            </View>
          ))}
        </View>

        {/* 相关标签 */}
        <View style={styles.section}>
          <View style={styles.tagContainer}>
            {herb.tags.map((tag, idx) => (
              <TouchableOpacity key={idx} style={[styles.tag, { borderColor: Colors.jade }]}>
                <Text style={styles.tagText}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* 底部按钮 */}
      <View style={[styles.bottomBar, Shadow.soft]}>
        <TouchableOpacity
          style={[styles.bookmarkBtn, bookmarked && { backgroundColor: Colors.vermilion }]}
          onPress={handleBookmark}
        >
          <Icon
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={bookmarked ? '#fff' : Colors.ink}
          />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.relatedBtn, Shadow.soft]}>
          <Text style={styles.relatedBtnText}>相关方剂</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.parchment },
  container: { flex: 1, padding: Spacing.md },

  // 头部
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  herbName: { fontSize: 28, fontWeight: 'bold', color: Colors.ink, marginBottom: 4 },
  latinName: { fontSize: 12, color: '#666', marginBottom: 4 },
  pinyin: { fontSize: 13, color: Colors.jade },

  natureBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm },
  natureBadgeText: { color: '#fff', fontWeight: '600', fontSize: 12 },

  aliasSection: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: '#eee' },
  label: { fontSize: 12, color: '#666', marginBottom: 4 },
  aliasText: { fontSize: 14, color: Colors.ink },

  propertiesGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.md, gap: Spacing.sm },
  propertyItem: { width: '48%', backgroundColor: '#f5f5f5', padding: Spacing.sm, borderRadius: Radius.sm },
  propertyLabel: { fontSize: 11, color: '#999', marginBottom: 2 },
  propertyValue: { fontSize: 13, fontWeight: '600', color: Colors.ink },

  // 功效
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.md },

  functionsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  functionBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.md },
  functionText: { fontSize: 13, color: Colors.jade, fontWeight: '600' },

  // 主治
  indicationItem: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, paddingLeft: Spacing.md },
  indicationDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.vermilion, marginRight: Spacing.sm },
  indicationText: { fontSize: 13, color: '#333', flex: 1 },

  // 用量
  card: { backgroundColor: '#fff', padding: Spacing.md, borderRadius: Radius.md, borderLeftColor: Colors.jade, borderLeftWidth: 4 },
  dosageText: { fontSize: 15, fontWeight: '600', color: Colors.ink, marginBottom: 4 },
  dosageNote: { fontSize: 12, color: '#666' },

  // 禁忌
  contraItem: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, paddingLeft: Spacing.md },
  contraText: { fontSize: 13, color: '#333', marginLeft: Spacing.sm, flex: 1 },

  // 标签
  tagContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.jade },
  tagText: { fontSize: 12, color: Colors.jade },

  // 底部
  bottomBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    backgroundColor: '#fff',
  },
  bookmarkBtn: { width: 50, height: 50, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', borderColor: Colors.jade, borderWidth: 2 },
  relatedBtn: { flex: 1, height: 50, borderRadius: Radius.md, backgroundColor: Colors.vermilion, justifyContent: 'center', alignItems: 'center' },
  relatedBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
