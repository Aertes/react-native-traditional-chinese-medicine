import { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';
import { useUserStore } from '../../store/useAppStore';
import type { Formula } from '../../types';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// Mock 数据（实际从 API 获取）
const FORMULAS_DATA: Record<string, Formula> = {
  '1': {
    id: '1',
    name: '四君子汤',
    pinyin: 'sì jūn zǐ tāng',
    source: '《黄帝内经》',
    category: '补气方剂',
    composition: [
      { herbId: '1', herbName: '人参', role: '君', dosage: '9g' },
      { herbId: '2', herbName: '黄芪', role: '臣', dosage: '12g' },
      { herbId: '3', herbName: '白术', role: '佐', dosage: '9g' },
      { herbId: '4', herbName: '甘草', role: '使', dosage: '6g' },
    ],
    functions: ['补气健脾', '增强免疫', '强身健体'],
    indications: ['脾胃虚弱', '气虚体质', '疲劳无力', '食欲不振'],
    method: '水煎服，每日1剂，分两次温服',
    notes: '本方补气力量平和，适合长期调理。肾虚有火、小便短赤者慎用',
    tags: ['补气', '健脾', '经典方剂', '冬季进补'],
  },
};

const ROLE_COLORS: Record<string, string> = {
  君: Colors.vermilion,
  臣: Colors.amber,
  佐: Colors.jade,
  使: '#8E44AD',
};

const ROLE_MEANING: Record<string, string> = {
  君: '主要治疗成分',
  臣: '辅助治疗',
  佐: '辅佐治疗和调和',
  使: '调和诸药',
};

export default function FormulaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [formula, setFormula] = useState<Formula | null>(null);
  const { isFormulaBookmarked, toggleFormulaBookmark } = useUserStore();
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (id) {
      // 实际应从 API 获取
      const data = FORMULAS_DATA[id];
      setFormula(data);
      if (data) {
        setBookmarked(isFormulaBookmarked(data.id));
      }
    }
  }, [id]);

  const handleBookmark = () => {
    if (formula) {
      toggleFormulaBookmark(formula.id);
      setBookmarked(!bookmarked);
    }
  };

  if (!formula) {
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
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.formulaName}>{formula.name}</Text>
              <Text style={styles.pinyin}>《{formula.pinyin}》</Text>
            </View>
          </View>

          {/* 出处 */}
          <View style={styles.sourceSection}>
            <Icon name="book-open-outline" size={14} color={Colors.jade} />
            <Text style={styles.sourceText}>{formula.source}</Text>
          </View>

          {/* 功效标签 */}
          <View style={styles.functionsContainer}>
            {formula.functions.map((fn, idx) => (
              <View key={idx} style={[styles.functionBadge, { backgroundColor: `${Colors.jade}20` }]}>
                <Text style={styles.functionText}>{fn}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 药物组成 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>药物组成</Text>
          <View style={[styles.compositionCard, Shadow.soft]}>
            {formula.composition.map((item, idx) => (
              <View key={idx}>
                <View style={styles.compositionItem}>
                  <View style={[styles.roleBadge, { backgroundColor: ROLE_COLORS[item.role] }]}>
                    <Text style={styles.roleBadgeText}>{item.role}</Text>
                  </View>
                  <View style={styles.compositionContent}>
                    <Text style={styles.herbName}>{item.herbName}</Text>
                    <Text style={styles.roleMeaning}>{ROLE_MEANING[item.role]}</Text>
                  </View>
                  <Text style={styles.dosage}>{item.dosage}</Text>
                </View>
                {item.processing && <Text style={styles.processingText}>炮制：{item.processing}</Text>}
                {idx < formula.composition.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>

          {/* 君臣佐使说明 */}
          <View style={styles.legendContainer}>
            {(['君', '臣', '佐', '使'] as const).map((role) => (
              <View key={role} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: ROLE_COLORS[role] }]} />
                <Text style={styles.legendText}>{role}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 使用功效 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>适应症</Text>
          {formula.indications.map((ind, idx) => (
            <View key={idx} style={styles.indicationItem}>
              <View style={styles.indicationDot} />
              <Text style={styles.indicationText}>{ind}</Text>
            </View>
          ))}
        </View>

        {/* 使用方法 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>用法用量</Text>
          <View style={[styles.methodCard, { borderLeftColor: Colors.vermilion, borderLeftWidth: 4 }]}>
            <Text style={styles.methodText}>{formula.method}</Text>
          </View>
        </View>

        {/* 注意事项 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>注意事项</Text>
          <View style={styles.notesCard}>
            <Icon name="alert-circle" size={18} color={Colors.amber} />
            <Text style={styles.notesText}>{formula.notes}</Text>
          </View>
        </View>

        {/* 相关标签 */}
        <View style={styles.section}>
          <View style={styles.tagContainer}>
            {formula.tags.map((tag, idx) => (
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
        <TouchableOpacity style={[styles.makeBtn, Shadow.soft]}>
          <Text style={styles.makeBtnText}>开始使用</Text>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  formulaName: { fontSize: 28, fontWeight: 'bold', color: Colors.ink, marginBottom: 4 },
  pinyin: { fontSize: 13, color: Colors.jade },

  sourceSection: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#eee' },
  sourceText: { fontSize: 13, color: '#666', marginLeft: Spacing.sm },

  functionsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  functionBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.md },
  functionText: { fontSize: 13, color: Colors.jade, fontWeight: '600' },

  // 组成
  section: { marginBottom: Spacing.lg },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.md },

  compositionCard: { backgroundColor: '#fff', borderRadius: Radius.md, overflow: 'hidden' },
  compositionItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md },
  roleBadge: { width: 36, height: 36, borderRadius: Radius.sm, justifyContent: 'center', alignItems: 'center' },
  roleBadgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  compositionContent: { flex: 1 },
  herbName: { fontSize: 14, fontWeight: '600', color: Colors.ink, marginBottom: 2 },
  roleMeaning: { fontSize: 11, color: '#999' },
  dosage: { fontSize: 13, fontWeight: '600', color: Colors.jade, minWidth: 40 },
  processingText: { fontSize: 11, color: '#999', paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  divider: { height: 1, backgroundColor: '#eee', marginHorizontal: Spacing.lg },

  legendContainer: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: '#eee' },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: Spacing.sm },
  legendText: { fontSize: 11, color: '#666' },

  // 适应症
  indicationItem: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, paddingLeft: Spacing.md },
  indicationDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.vermilion, marginRight: Spacing.sm },
  indicationText: { fontSize: 13, color: '#333', flex: 1 },

  // 用法
  methodCard: { backgroundColor: '#fff', padding: Spacing.md, borderRadius: Radius.md, borderLeftColor: Colors.jade, borderLeftWidth: 4 },
  methodText: { fontSize: 13, color: '#333', lineHeight: 20 },

  // 注意事项
  notesCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fff', padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.md },
  notesText: { flex: 1, fontSize: 12, color: '#333', lineHeight: 18 },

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
  makeBtn: { flex: 1, height: 50, borderRadius: Radius.md, backgroundColor: Colors.vermilion, justifyContent: 'center', alignItems: 'center' },
  makeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
