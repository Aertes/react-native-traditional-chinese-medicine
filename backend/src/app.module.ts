// ═══════════════════════════════════════════════════
//  AppModule — 根模块
// ═══════════════════════════════════════════════════
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { FormulasModule } from './formulas/formulas.module';
import { HerbsModule } from './herbs/herbs.module';
import { DiagnosisModule } from './diagnosis/diagnosis.module';

@Module({
  imports: [
    // ── 环境变量 ────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // ── 限流 ────────────────────────────────────
    ThrottlerModule.forRoot([
      { name: 'short',  ttl: 1000,  limit: 10  }, // 1秒 10次
      { name: 'medium', ttl: 10000, limit: 50  }, // 10秒 50次
      { name: 'long',   ttl: 60000, limit: 100 }, // 1分钟 100次
    ]),

    // ── 缓存（用于 Controller 缓存拦截器）──────────
    CacheModule.register({
      isGlobal: true,
    }),

    // ── 业务模块 ────────────────────────────────
    FormulasModule,
    HerbsModule,
    DiagnosisModule,
  ],
})
export class AppModule {}
