import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsArray, IsEnum, IsPhoneNumber } from 'class-validator';
import { CustomerSource, CustomerStatus } from '@prisma/client';

export class CreateCustomerDto {
  @ApiProperty({ description: '客户名称', example: '张三' })
  @IsNotEmpty({ message: '客户名称不能为空' })
  name: string;

  @ApiPropertyOptional({ description: '公司名称', example: '科技有限公司' })
  company?: string;

  @ApiProperty({ description: '联系电话', example: '13800138000' })
  @IsNotEmpty({ message: '联系电话不能为空' })
  phone: string;

  @ApiPropertyOptional({ description: '邮箱', example: 'zhangsan@example.com' })
  email?: string;

  @ApiPropertyOptional({ description: '地址', example: '北京市朝阳区' })
  address?: string;

  @ApiProperty({ description: '客户来源', enum: CustomerSource, example: 'ONLINE_AD' })
  @IsEnum(CustomerSource, { message: '客户来源不正确' })
  source: CustomerSource;

  @ApiPropertyOptional({ description: '标签列表', example: ['VIP', '高价值'] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '客户等级', example: 1 })
  level?: number;

  @ApiPropertyOptional({ description: '备注', example: '重要客户' })
  remark?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional({ description: '客户名称', example: '张三' })
  name?: string;

  @ApiPropertyOptional({ description: '公司名称', example: '科技有限公司' })
  company?: string;

  @ApiPropertyOptional({ description: '联系电话', example: '13800138000' })
  phone?: string;

  @ApiPropertyOptional({ description: '邮箱', example: 'zhangsan@example.com' })
  email?: string;

  @ApiPropertyOptional({ description: '地址', example: '北京市朝阳区' })
  address?: string;

  @ApiPropertyOptional({ description: '客户来源', enum: CustomerSource, example: 'ONLINE_AD' })
  @IsEnum(CustomerSource, { message: '客户来源不正确' })
  source?: CustomerSource;

  @ApiPropertyOptional({ description: '标签列表', example: ['VIP', '高价值'] })
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ description: '客户状态', enum: CustomerStatus, example: 'ACTIVE' })
  @IsEnum(CustomerStatus, { message: '客户状态不正确' })
  status?: CustomerStatus;

  @ApiPropertyOptional({ description: '客户等级', example: 1 })
  level?: number;

  @ApiPropertyOptional({ description: '备注', example: '重要客户' })
  remark?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;
}

export class MergeCustomerDto {
  @ApiProperty({ description: '目标客户ID（保留）', example: 1 })
  @IsNotEmpty({ message: '目标客户ID不能为空' })
  targetId: number;

  @ApiProperty({ description: '源客户ID列表（合并后删除）', example: [2, 3] })
  @IsNotEmpty({ message: '源客户ID列表不能为空' })
  @IsArray()
  sourceIds: number[];
}

export class QueryCustomerDto {
  @ApiPropertyOptional({ description: '关键词搜索（名称/电话/公司）', example: '张三' })
  keyword?: string;

  @ApiPropertyOptional({ description: '客户来源', enum: CustomerSource, example: 'ONLINE_AD' })
  @IsEnum(CustomerSource, { message: '客户来源不正确' })
  source?: CustomerSource;

  @ApiPropertyOptional({ description: '客户状态', enum: CustomerStatus, example: 'ACTIVE' })
  @IsEnum(CustomerStatus, { message: '客户状态不正确' })
  status?: CustomerStatus;

  @ApiPropertyOptional({ description: '标签', example: 'VIP' })
  tag?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;

  @ApiPropertyOptional({ description: '页码', example: 1, default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: '每页条数', example: 10, default: 10 })
  pageSize?: number;
}
