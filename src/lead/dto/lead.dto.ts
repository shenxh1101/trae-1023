import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsArray, IsEnum } from 'class-validator';
import { CustomerSource, LeadStatus } from '@prisma/client';

export class CreateLeadDto {
  @ApiProperty({ description: '线索名称', example: '李总' })
  @IsNotEmpty({ message: '线索名称不能为空' })
  name: string;

  @ApiPropertyOptional({ description: '公司名称', example: '互联网公司' })
  company?: string;

  @ApiProperty({ description: '联系电话', example: '13900139000' })
  @IsNotEmpty({ message: '联系电话不能为空' })
  phone: string;

  @ApiPropertyOptional({ description: '邮箱', example: 'lizong@example.com' })
  email?: string;

  @ApiProperty({ description: '线索来源', enum: CustomerSource, example: 'REFERRAL' })
  @IsEnum(CustomerSource, { message: '线索来源不正确' })
  source: CustomerSource;

  @ApiPropertyOptional({ description: '标签列表', example: ['潜在客户', '高意向'] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '备注', example: '对产品很感兴趣' })
  remark?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;
}

export class UpdateLeadDto {
  @ApiPropertyOptional({ description: '线索名称', example: '李总' })
  name?: string;

  @ApiPropertyOptional({ description: '公司名称', example: '互联网公司' })
  company?: string;

  @ApiPropertyOptional({ description: '联系电话', example: '13900139000' })
  phone?: string;

  @ApiPropertyOptional({ description: '邮箱', example: 'lizong@example.com' })
  email?: string;

  @ApiPropertyOptional({ description: '线索来源', enum: CustomerSource, example: 'REFERRAL' })
  @IsEnum(CustomerSource, { message: '线索来源不正确' })
  source?: CustomerSource;

  @ApiPropertyOptional({ description: '标签列表', example: ['潜在客户', '高意向'] })
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '线索状态', enum: LeadStatus, example: 'FOLLOWING' })
  @IsEnum(LeadStatus, { message: '线索状态不正确' })
  status?: LeadStatus;

  @ApiPropertyOptional({ description: '备注', example: '对产品很感兴趣' })
  remark?: string;
}

export class QueryLeadDto {
  @ApiPropertyOptional({ description: '关键词搜索（名称/电话/公司）', example: '李总' })
  keyword?: string;

  @ApiPropertyOptional({ description: '线索来源', enum: CustomerSource, example: 'REFERRAL' })
  @IsEnum(CustomerSource, { message: '线索来源不正确' })
  source?: CustomerSource;

  @ApiPropertyOptional({ description: '线索状态', enum: LeadStatus, example: 'NEW' })
  @IsEnum(LeadStatus, { message: '线索状态不正确' })
  status?: LeadStatus;

  @ApiPropertyOptional({ description: '标签', example: '高意向' })
  tag?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;

  @ApiPropertyOptional({ description: '页码', example: 1, default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: '每页条数', example: 10, default: 10 })
  pageSize?: number;
}

export class AssignLeadDto {
  @ApiProperty({ description: '负责人ID', example: 2 })
  @IsNotEmpty({ message: '负责人ID不能为空' })
  assignedTo: number;

  @ApiPropertyOptional({ description: '分配备注', example: '重点跟进' })
  remark?: string;
}

export class ConvertLeadDto {
  @ApiProperty({ description: '客户等级', example: 1 })
  level?: number;

  @ApiProperty({ description: '备注', example: '已确认需求，转为正式客户' })
  remark?: string;
}
