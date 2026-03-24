import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class HistoryMessageDto {
  @IsString() @IsNotEmpty() role: string;
  @IsString() @IsNotEmpty() content: string;
}

export class CreateMessageDto {
  @ApiProperty({ description: '用户消息内容' })
  @IsString() @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({ description: '历史消息（多轮对话）' })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => HistoryMessageDto)
  history?: HistoryMessageDto[];
}