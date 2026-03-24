import { Controller, Post, Get, Body, Param, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { DiagnosisService } from './diagnosis.service';
import { CreateMessageDto } from './dto/create-message.dto';

@ApiTags('diagnosis')
@Controller({ path: 'diagnosis', version: '1' })
export class DiagnosisController {
  constructor(private readonly diagnosisService: DiagnosisService) {}

  @Post('sessions')
  @ApiOperation({ summary: '创建问诊会话' })
  createSession(@Headers('x-device-id') deviceId?: string) {
    return this.diagnosisService.createSession(deviceId);
  }

  @Post('sessions/:id/messages')
  @ApiOperation({ summary: '发送消息（AI 回复）' })
  @ApiParam({ name: 'id', description: '会话 ID' })
  sendMessage(@Param('id') id: string, @Body() dto: CreateMessageDto) {
    return this.diagnosisService.sendMessage(id, dto);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: '获取会话历史' })
  getSession(@Param('id') id: string) {
    return this.diagnosisService.getSession(id);
  }

  @Get('sessions')
  @ApiOperation({ summary: '获取设备问诊记录' })
  getSessions(@Headers('x-device-id') deviceId: string) {
    return this.diagnosisService.getUserSessions(deviceId);
  }
}