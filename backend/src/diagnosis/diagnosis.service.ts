import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { DiagnosisSession } from './diagnosis-session.entity';
import { DiagnosisMessage } from './diagnosis-message.entity';
import { CreateMessageDto } from './dto/create-message.dto';

const TCM_SYSTEM = `你是一位精通中医的AI助手，具备深厚的中医理论知识（阴阳五行、脏腑经络、病因病机、四诊八纲、辨证论治）。

职责：
1. 通过问诊了解患者症状（问诊为主）
2. 运用中医辨证思维分析症状，给出证型判断
3. 推荐相关中药材和经典方剂，说明功效
4. 提供穴位保健和生活调摄建议

回答规范：
- 语气温和专业，适当引用中医典籍
- 推荐药材时注明性味归经
- 简洁分点，重点突出
- 结尾提醒：建议仅供参考，严重疾病必须就医`;

@Injectable()
export class DiagnosisService {
  private readonly logger = new Logger(DiagnosisService.name);
  private readonly anthropic: Anthropic;

  constructor(private readonly config: ConfigService) {
    this.anthropic = new Anthropic({ apiKey: this.config.get<string>('ANTHROPIC_API_KEY') });
  }

  // 内存存储（开发模式）
  private static sessions: Map<string, DiagnosisSession & { messages: DiagnosisMessage[] }> = new Map();

  async createSession(deviceId?: string): Promise<DiagnosisSession> {
    const id = `session_${Date.now()}`;
    const session: any = {
      id,
      deviceId,
      status: 'active',
      symptoms: [],
      diagnosisResult: null,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    DiagnosisService.sessions.set(id, session);
    return session;
  }

  async sendMessage(sessionId: string, dto: CreateMessageDto) {
    const session = DiagnosisService.sessions.get(sessionId);
    if (!session) throw new NotFoundException('会话不存在');

    // 保存用户消息
    const userMsg: any = { id: `msg_${Date.now()}`, sessionId, role: 'user', content: dto.message, createdAt: new Date() };
    session.messages.push(userMsg);

    // 构建消息历史
    const messages: Anthropic.MessageParam[] = [
      ...(dto.history ?? []).map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user', content: dto.message },
    ];

    // 调用 Claude API
    this.logger.log(`Calling Claude for session ${sessionId}`);
    const response = await this.anthropic.messages.create({
      model: this.config.get<string>('CLAUDE_MODEL', 'claude-sonnet-4-20250514'),
      max_tokens: 1024,
      system: TCM_SYSTEM,
      messages,
    });

    const aiText = response.content[0].type === 'text' ? response.content[0].text : '';
    const tokensUsed = response.usage.output_tokens;

    // 保存 AI 回复
    const aiMsg: any = { id: `msg_${Date.now()+1}`, sessionId, role: 'assistant', content: aiText, tokensUsed, createdAt: new Date() };
    session.messages.push(aiMsg);
    session.updatedAt = new Date();

    return { message: aiText, sessionId, tokensUsed };
  }

  async getSession(sessionId: string) {
    const session = DiagnosisService.sessions.get(sessionId);
    if (!session) throw new NotFoundException('会话不存在');
    // 返回会话与按时间排序的消息
    session.messages = session.messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return session;
  }

  async getUserSessions(deviceId: string): Promise<DiagnosisSession[]> {
    const all = Array.from(DiagnosisService.sessions.values()).filter(s => s.deviceId === deviceId);
    return all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 20);
  }
}