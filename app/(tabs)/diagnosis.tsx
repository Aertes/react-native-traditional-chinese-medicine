import { useState, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius, Shadow } from '../../constants/theme';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SYSTEM_PROMPT = `你是一位精通中医的AI助手，具备深厚的中医理论知识（包括阴阳五行、脏腑经络、病因病机、四诊八纲、辨证论治等）。

你的职责：
1. 通过问诊了解患者症状（望闻问切的问诊部分）
2. 运用中医辨证思维分析症状
3. 给出中医证型判断和调理建议
4. 推荐相关中药材和经典方剂
5. 提供穴位保健建议

注意事项：
- 你的建议仅供参考，严重疾病必须就医
- 用温和、专业的语气回答
- 适当引用中医经典（如《黄帝内经》）
- 推荐具体药材时注明性味归经和功效
- 回答简洁，重点突出，使用分点或分段格式`;

const WELCOME = `您好，我是您的中医 AI 助手。

我可以帮您：
• 分析症状，辨别证型
• 推荐合适的中药材和方剂
• 提供穴位保健建议
• 解答中医养生问题

请描述您的症状或提问，我们开始吧 🌿`;

const QUICK_QUESTIONS = [
  '最近总是疲惫乏力，是气虚吗？',
  '失眠多梦，心烦易怒，怎么调理？',
  '舌苔厚腻，脾胃湿热如何处理？',
  '月经不调，气血不足怎么补？',
];

export default function DiagnosisScreen() {
  const [messages, setMessages] = useState<Message[]>([{
    id: 'welcome', role: 'assistant', content: WELCOME, timestamp: new Date(),
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`, role: 'user', content: text.trim(), timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      // 构建对话历史
      const history = [...messages.filter(m => m.id !== 'welcome'), userMsg].map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: history,
        }),
      });

      const data = await response.json();
      const aiText = data.content?.[0]?.text ?? '抱歉，暂时无法回答，请稍后再试。';

      const aiMsg: Message = {
        id: `a_${Date.now()}`, role: 'assistant', content: aiText, timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`, role: 'assistant',
        content: '网络连接异常，请检查网络后重试。',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading]);

  const renderMessage = useCallback(({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgRow, isUser && styles.msgRowUser]}>
        {!isUser && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>✦</Text>
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
          <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {/* 顶部标题 */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.statusDot} />
            <Text style={styles.headerTitle}>AI 问诊</Text>
          </View>
          <Text style={styles.headerSub}>由 Claude 提供支持</Text>
        </View>

        {/* 消息列表 */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={i => i.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            isLoading ? (
              <View style={styles.typingRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>✦</Text>
                </View>
                <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
                  <ActivityIndicator size="small" color={Colors.vermilion} />
                  <Text style={styles.typingText}>正在思考…</Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* 快捷问题（仅初始显示） */}
        {messages.length <= 1 && (
          <View style={styles.quickWrap}>
            {QUICK_QUESTIONS.map(q => (
              <TouchableOpacity key={q} style={styles.quickChip} onPress={() => sendMessage(q)}>
                <Text style={styles.quickText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 输入框 */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="描述您的症状…"
            placeholderTextColor={Colors.inkFade}
            multiline
            maxLength={500}
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
          >
            <Text style={styles.sendIcon}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.parchment },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.mistDark,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.jade },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  headerSub: { fontSize: 12, color: Colors.inkFade },

  msgList: { padding: Spacing.base, gap: Spacing.md, paddingBottom: Spacing.xl },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  msgRowUser: { flexDirection: 'row-reverse' },

  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.vermilion,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  avatarText: { color: Colors.white, fontSize: 12 },

  bubble: {
    maxWidth: '78%', borderRadius: Radius.xl,
    padding: Spacing.md, paddingHorizontal: Spacing.base,
  },
  bubbleAI: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: Radius.sm,
    ...Shadow.sm,
  },
  bubbleUser: {
    backgroundColor: Colors.vermilion,
    borderBottomRightRadius: Radius.sm,
  },
  bubbleText: { fontSize: 14, color: Colors.ink, lineHeight: 22 },
  bubbleTextUser: { color: Colors.white },

  typingRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, marginTop: Spacing.sm },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
  typingText: { fontSize: 13, color: Colors.inkFade },

  quickWrap: {
    paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm, gap: Spacing.xs, flexWrap: 'wrap',
    flexDirection: 'row',
  },
  quickChip: {
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    borderWidth: 1, borderColor: Colors.vermilion + '40',
    marginBottom: 4,
  },
  quickText: { fontSize: 12, color: Colors.vermilion },

  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    padding: Spacing.sm, paddingHorizontal: Spacing.base,
    backgroundColor: Colors.white,
    borderTopWidth: 1, borderTopColor: Colors.mistDark,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.parchment,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: 14, color: Colors.ink, maxHeight: 100,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.vermilion,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.vermilion,
  },
  sendBtnDisabled: { backgroundColor: Colors.mist, shadowOpacity: 0 },
  sendIcon: { color: Colors.white, fontSize: 18, fontWeight: '700' },
});
