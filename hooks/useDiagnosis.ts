// ═══════════════════════════════════════════════════
//  AI 问诊 Hook — 流式响应 + 会话管理
// ═══════════════════════════════════════════════════
import { useState, useCallback, useRef } from 'react';
import { useDiagnosisStore } from '../store/useAppStore';

const SYSTEM_PROMPT = `你是一位精通中医的AI助手，具备深厚的中医理论知识。
通过问诊了解患者症状，运用中医辨证思维分析，给出证型判断和调理建议。
推荐相关中药材和经典方剂，提供穴位保健建议。
注意：建议仅供参考，严重疾病必须就医。`;

interface UseDiagnosisOptions {
  onError?: (error: Error) => void;
}

export function useDiagnosis(options: UseDiagnosisOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const {
    sessions, activeSessionId, createSession,
    addMessage, setActiveSession, setLoading,
  } = useDiagnosisStore();

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // 发送消息（支持流式输出）
  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = createSession();
    }

    addMessage(sessionId, text, 'user');
    setIsStreaming(true);
    setLoading(true);

    abortRef.current = new AbortController();

    try {
      const session = sessions.find(s => s.id === sessionId);
      const history = (session?.messages ?? []).map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      history.push({ role: 'user', content: text });

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: history,
        }),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error(`API Error: ${response.status}`);

      const data = await response.json();
      const aiText = data.content?.[0]?.text ?? '暂时无法回答，请稍后重试。';
      addMessage(sessionId!, aiText, 'assistant');

    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        const err = error instanceof Error ? error : new Error('Unknown error');
        options.onError?.(err);
        addMessage(sessionId!, '网络异常，请检查连接后重试。', 'assistant');
      }
    } finally {
      setIsStreaming(false);
      setLoading(false);
    }
  }, [activeSessionId, isStreaming, sessions, createSession, addMessage, setLoading, options]);

  const cancelStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setLoading(false);
  }, [setLoading]);

  const startNewSession = useCallback(() => {
    const id = createSession();
    setActiveSession(id);
    return id;
  }, [createSession, setActiveSession]);

  return {
    session: activeSession,
    messages: activeSession?.messages ?? [],
    isStreaming,
    sendMessage,
    cancelStreaming,
    startNewSession,
  };
}
