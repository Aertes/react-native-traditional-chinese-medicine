import { Controller, Get, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { HerbsService } from './herbs.service';
import { HerbQueryDto } from './dto/herb-query.dto';

@ApiTags('herbs')
@Controller({ path: 'herbs', version: '1' })
@UseInterceptors(CacheInterceptor)
export class HerbsController {
  constructor(private readonly herbsService: HerbsService) {}

  @Get()
  @CacheTTL(600)
  @ApiOperation({ summary: '获取药材列表（分页 + 筛选）' })
  findAll(@Query() query: HerbQueryDto) {
    return this.herbsService.findAll(query);
  }

  @Get('categories')
  @CacheTTL(3600)
  @ApiOperation({ summary: '获取所有药材分类' })
  getCategories() {
    return this.herbsService.getCategories();
  }

  @Get('category/:category')
  @CacheTTL(600)
  @ApiOperation({ summary: '按分类获取药材（简列）' })
  findByCategory(@Param('category') category: string) {
    return this.herbsService.findByCategory(category);
  }

  @Get(':id')
  @CacheTTL(1800)
  @ApiOperation({ summary: '获取药材详情' })
  findOne(@Param('id') id: string) {
    return this.herbsService.findOne(id);
  }
}