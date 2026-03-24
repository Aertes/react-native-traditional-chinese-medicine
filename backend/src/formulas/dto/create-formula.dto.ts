import { IsString, IsOptional, IsArray, IsEnum, Min, Max } from 'class-validator';

export class CreateFormulaDto {
  contraindications(contraindications: any) {
    throw new Error('Method not implemented.');
  }
  @IsString() name: string;
  @IsOptional() @IsString() pinyin?: string;
  @IsOptional() @IsString() source?: string;
  @IsString() category: string;
  
  @IsOptional() @IsArray() composition?: Array<{
    herbId: string;
    herbName: string;
    role: '君' | '臣' | '佐' | '使';
    dosage: string;
    processing?: string;
  }>;

  @IsOptional() @IsArray() functions?: string[];
  @IsOptional() @IsArray() indications?: string[];
  @IsOptional() @IsString() method?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() tags?: string[];
}

export class UpdateFormulaDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() pinyin?: string;
  @IsOptional() @IsString() source?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsArray() composition?: Array<{
    herbId: string;
    herbName: string;
    role: '君' | '臣' | '佐' | '使';
    dosage: string;
    processing?: string;
  }>;
  @IsOptional() @IsArray() functions?: string[];
  @IsOptional() @IsArray() indications?: string[];
  @IsOptional() @IsString() method?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() tags?: string[];
  contraindications: any;
}

export class FormulaQueryDto {
  @IsOptional() @IsString() query?: string;
  @IsOptional() @IsString() category?: string;
  
  @IsOptional() @Min(1) page: number = 1;
  @IsOptional() @Min(1) @Max(100) limit: number = 20;
}
