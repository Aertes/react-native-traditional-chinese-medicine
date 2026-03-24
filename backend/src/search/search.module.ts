import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Herb } from '../herbs/herb.entity';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Herb])],
  providers: [SearchService],
  controllers: [SearchController],
})
export class SearchModule {}