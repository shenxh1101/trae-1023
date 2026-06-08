import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { FollowUpType } from '@prisma/client';

export class CreateFollowUpDto {
  @ApiPropertyOptional({ description: '客户ID', example: 1 })
  customerId?: number;

  @ApiPropertyOptional({ description: '线索ID', example: 1 })
  leadId?: number;

  @ApiProperty({ description: '跟进类型', enum: FollowUpType, example: 'CALL' })
  @IsNotEmpty({ message: '跟进类型不能为空' })
  @IsEnum(FollowUpType, { message: '跟进类型不正确' })
  type: FollowUpType;

  @ApiProperty({ description: '跟进内容', example: '电话沟通后，客户对产品功能表示兴趣，约定下周拜访' })
  @IsNotEmpty({ message: '跟进内容不能为空' })
  content: string;

  @ApiPropertyOptional({ description: '跟进结果', example: '客户同意进一步演示产品' })
  result?: string;

  @ApiPropertyOptional({ description: '附件URL', example: 'https://example.com/files/meeting-notes.pdf' })
  attachmentUrl?: string;

  @ApiProperty({ description: '跟进时间', example: '2024-01-15T14:30:00Z' })
  @IsNotEmpty({ message: '跟进时间不能为空' })
  @IsDateString({}, { message: '跟进时间格式不正确' })
  followUpAt: string;
}

export class UpdateFollowUpDto {
  @ApiPropertyOptional({ description: '跟进类型', enum: FollowUpType, example: 'VISIT' })
  @IsEnum(FollowUpType, { message: '跟进类型不正确' })
  type?: FollowUpType;

  @ApiPropertyOptional({ description: '跟进内容', example: '现场拜访演示' })
  content?: string;

  @ApiPropertyOptional({ description: '跟进结果', example: '已签订合同' })
  result?: string;

  @ApiPropertyOptional({ description: '附件URL', example: 'https://example.com/files/contract.pdf' })
  attachmentUrl?: string;

  @ApiPropertyOptional({ description: '跟进时间', example: '2024-01-15T14:30:00Z' })
  @IsDateString({}, { message: '跟进时间格式不正确' })
  followUpAt?: string;
}

export class QueryFollowUpDto {
  @ApiPropertyOptional({ description: '客户ID', example: 1 })
  customerId?: number;

  @ApiPropertyOptional({ description: '线索ID', example: 1 })
  leadId?: number;

  @ApiPropertyOptional({ description: '跟进类型', enum: FollowUpType, example: 'CALL' })
  @IsEnum(FollowUpType, { message: '跟进类型不正确' })
  type?: FollowUpType;

  @ApiPropertyOptional({ description: '创建人ID', example: 1 })
  createdBy?: number;

  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2024-01-31' })
  endDate?: string;

  @ApiPropertyOptional({ description: '关键词搜索', example: '合同' })
  keyword?: string;

  @ApiPropertyOptional({ description: '页码', example: 1, default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: '每页条数', example: 10, default: 10 })
  pageSize?: number;
}
