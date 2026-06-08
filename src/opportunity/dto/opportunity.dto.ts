import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsDateString, IsNumber, Min } from 'class-validator';
import { OpportunityStage } from '@prisma/client';

export class CreateOpportunityDto {
  @ApiProperty({ description: '客户ID', example: 1 })
  @IsNotEmpty({ message: '客户ID不能为空' })
  customerId: number;

  @ApiProperty({ description: '商机名称', example: '企业SaaS系统采购项目' })
  @IsNotEmpty({ message: '商机名称不能为空' })
  name: string;

  @ApiProperty({ description: '商机金额（万元）', example: 50 })
  @IsNotEmpty({ message: '商机金额不能为空' })
  @IsNumber({}, { message: '商机金额必须是数字' })
  @Min(0, { message: '商机金额不能小于0' })
  amount: number;

  @ApiPropertyOptional({ description: '预计成交日期', example: '2024-06-30' })
  @IsDateString({}, { message: '预计成交日期格式不正确' })
  expectedCloseDate?: string;

  @ApiPropertyOptional({ description: '成交概率（%）', example: 50 })
  @IsNumber({}, { message: '成交概率必须是数字' })
  probability?: number;

  @ApiPropertyOptional({ description: '备注', example: '客户预算充足，需求明确' })
  remark?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;
}

export class UpdateOpportunityDto {
  @ApiPropertyOptional({ description: '商机名称', example: '企业SaaS系统采购项目（更新）' })
  name?: string;

  @ApiPropertyOptional({ description: '商机金额（万元）', example: 60 })
  @IsNumber({}, { message: '商机金额必须是数字' })
  @Min(0, { message: '商机金额不能小于0' })
  amount?: number;

  @ApiPropertyOptional({ description: '当前阶段', enum: OpportunityStage, example: 'REQUIREMENT_ANALYSIS' })
  @IsEnum(OpportunityStage, { message: '阶段不正确' })
  stage?: OpportunityStage;

  @ApiPropertyOptional({ description: '预计成交日期', example: '2024-07-15' })
  @IsDateString({}, { message: '预计成交日期格式不正确' })
  expectedCloseDate?: string;

  @ApiPropertyOptional({ description: '成交概率（%）', example: 60 })
  @IsNumber({}, { message: '成交概率必须是数字' })
  probability?: number;

  @ApiPropertyOptional({ description: '备注', example: '需求已确认，进入方案阶段' })
  remark?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 2 })
  assignedTo?: number;
}

export class ChangeStageDto {
  @ApiProperty({ description: '目标阶段', enum: OpportunityStage, example: 'PROPOSAL' })
  @IsNotEmpty({ message: '目标阶段不能为空' })
  @IsEnum(OpportunityStage, { message: '阶段不正确' })
  toStage: OpportunityStage;

  @ApiPropertyOptional({ description: '变更备注', example: '已完成需求分析，提交方案' })
  remark?: string;
}

export class QueryOpportunityDto {
  @ApiPropertyOptional({ description: '客户ID', example: 1 })
  customerId?: number;

  @ApiPropertyOptional({ description: '商机阶段', enum: OpportunityStage, example: 'INITIAL_CONTACT' })
  @IsEnum(OpportunityStage, { message: '阶段不正确' })
  stage?: OpportunityStage;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;

  @ApiPropertyOptional({ description: '创建人ID', example: 1 })
  createdBy?: number;

  @ApiPropertyOptional({ description: '最小金额（万元）', example: 10 })
  minAmount?: number;

  @ApiPropertyOptional({ description: '最大金额（万元）', example: 100 })
  maxAmount?: number;

  @ApiPropertyOptional({ description: '预计成交开始日期', example: '2024-01-01' })
  startExpectedDate?: string;

  @ApiPropertyOptional({ description: '预计成交结束日期', example: '2024-12-31' })
  endExpectedDate?: string;

  @ApiPropertyOptional({ description: '关键词搜索', example: 'SaaS' })
  keyword?: string;

  @ApiPropertyOptional({ description: '页码', example: 1, default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: '每页条数', example: 10, default: 10 })
  pageSize?: number;
}
