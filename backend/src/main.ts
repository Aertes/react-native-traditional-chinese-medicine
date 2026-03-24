// ═══════════════════════════════════════════════════
//  main.ts — NestJS 启动入口
//  适配器：Fastify（高性能）
//  全局：Validation Pipe · Swagger · CORS · Prefix
// ═══════════════════════════════════════════════════
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: true }),
  );

  const config = app.get(ConfigService);

  // ── CORS ──────────────────────────────────────
  app.enableCors({
    origin: config.get<string>('ALLOWED_ORIGINS', 'http://localhost:8081').split(','),
    credentials: true,
  });

  // ── 全局前缀 & 版本控制 ───────────────────────
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

  // ── 全局管道（DTO 验证 + 自动转换）────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // 过滤多余字段
      forbidNonWhitelisted: true,
      transform: true,           // 自动类型转换（string → number）
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // ── Swagger 文档 ──────────────────────────────
  if (config.get('NODE_ENV') !== 'production') {
    const doc = new DocumentBuilder()
      .setTitle('岐黄 · 中医 App API')
      .setDescription('中医知识学习与 AI 问诊后端接口')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('herbs',     '药材管理')
      .addTag('formulas',  '方剂管理')
      .addTag('diagnosis', 'AI 问诊')
      .addTag('search',    '全局搜索')
      .addTag('auth',      '认证授权')
      .addTag('users',     '用户管理')
      .build();

    const document = SwaggerModule.createDocument(app, doc);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  const port = config.get<number>('PORT', 5000);
  await app.listen(port, '127.0.0.1');
  console.log(`\n🌿 中医 App 服务启动 → http://localhost:${port}/api`);
  console.log(`📖 Swagger 文档     → http://localhost:${port}/docs\n`);
}

bootstrap();
