import { Controller, Get, Post, Body, Param, Put, Delete, Query } from '@nestjs/common';
import { FormulasService } from './formulas.service';
import { CreateFormulaDto, UpdateFormulaDto, FormulaQueryDto } from './dto/create-formula.dto';

@Controller('formulas')
export class FormulasController {
  constructor(private readonly service: FormulasService) {}

  @Post()
  async create(@Body() dto: CreateFormulaDto) {
    return this.service.create(dto);
  }

  @Get()
  async findAll(@Query() query: FormulaQueryDto) {
    return this.service.findAll(query);
  }

  @Get('categories')
  async getCategories() {
    return this.service.getCategories();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get('category/:category')
  async findByCategory(@Param('category') category: string) {
    return this.service.findByCategory(category);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateFormulaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.service.remove(id);
    return { message: `方剂 ${id} 已删除` };
  }
}
