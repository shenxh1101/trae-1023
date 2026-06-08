import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class StatisticsQueryDto {
  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2024-12-31' })
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({ description: '用户ID（个人业绩时使用）', example: 1 })
  @IsOptional()
  userId?: number;
}
