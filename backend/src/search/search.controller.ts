import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength } from 'class-validator';
import { SearchService } from './search.service';

export class SearchQueryDto {
  @IsString() @MinLength(1) q: string;
  @IsOptional() @IsString() type?: string;
}

@ApiTags('search')
@Controller({ path: 'search', version: '1' })
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: '全局搜索（药材/方剂/穴位）' })
  @ApiQuery({ name: 'q', required: true, description: '搜索关键词' })
  search(@Query() dto: SearchQueryDto) {
    return this.searchService.globalSearch(dto.q);
  }
}