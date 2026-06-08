import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsDateString, IsArray } from 'class-validator';
import { TaskStatus, TaskPriority } from '@prisma/client';

export class CreateTaskDto {
  @ApiProperty({ description: '任务标题', example: '客户回访' })
  @IsNotEmpty({ message: '任务标题不能为空' })
  title: string;

  @ApiPropertyOptional({ description: '任务描述', example: '回访客户，了解使用情况' })
  description?: string;

  @ApiPropertyOptional({ description: '关联客户ID', example: 1 })
  customerId?: number;

  @ApiProperty({ description: '任务类型', example: '回访' })
  @IsNotEmpty({ message: '任务类型不能为空' })
  type: string;

  @ApiPropertyOptional({ description: '任务优先级', enum: TaskPriority, example: 'MEDIUM' })
  @IsEnum(TaskPriority, { message: '优先级不正确' })
  priority?: TaskPriority;

  @ApiProperty({ description: '截止日期', example: '2024-02-01T10:00:00Z' })
  @IsNotEmpty({ message: '截止日期不能为空' })
  @IsDateString({}, { message: '截止日期格式不正确' })
  dueDate: string;

  @ApiPropertyOptional({ description: '提醒时间', example: '2024-02-01T09:00:00Z' })
  @IsDateString({}, { message: '提醒时间格式不正确' })
  remindAt?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;
}

export class GenerateReturnVisitDto {
  @ApiProperty({ description: '客户ID列表', example: [1, 2, 3] })
  @IsNotEmpty({ message: '客户ID列表不能为空' })
  @IsArray()
  customerIds: number[];

  @ApiProperty({ description: '回访类型', example: '定期回访' })
  @IsNotEmpty({ message: '回访类型不能为空' })
  type: string;

  @ApiPropertyOptional({ description: '任务优先级', enum: TaskPriority, example: 'MEDIUM' })
  @IsEnum(TaskPriority, { message: '优先级不正确' })
  priority?: TaskPriority;

  @ApiProperty({ description: '回访开始日期', example: '2024-02-01' })
  @IsNotEmpty({ message: '回访开始日期不能为空' })
  startDate: string;

  @ApiPropertyOptional({ description: '间隔天数（批量生成时）', example: 1 })
  intervalDays?: number;
}

export class UpdateTaskDto {
  @ApiPropertyOptional({ description: '任务标题', example: '客户回访（更新）' })
  title?: string;

  @ApiPropertyOptional({ description: '任务描述', example: '回访客户，了解使用情况，收集反馈' })
  description?: string;

  @ApiPropertyOptional({ description: '任务状态', enum: TaskStatus, example: 'COMPLETED' })
  @IsEnum(TaskStatus, { message: '状态不正确' })
  status?: TaskStatus;

  @ApiPropertyOptional({ description: '任务优先级', enum: TaskPriority, example: 'HIGH' })
  @IsEnum(TaskPriority, { message: '优先级不正确' })
  priority?: TaskPriority;

  @ApiPropertyOptional({ description: '截止日期', example: '2024-02-05T10:00:00Z' })
  @IsDateString({}, { message: '截止日期格式不正确' })
  dueDate?: string;

  @ApiPropertyOptional({ description: '提醒时间', example: '2024-02-05T09:00:00Z' })
  @IsDateString({}, { message: '提醒时间格式不正确' })
  remindAt?: string;

  @ApiPropertyOptional({ description: '负责人ID', example: 2 })
  assignedTo?: number;
}

export class CompleteTaskDto {
  @ApiPropertyOptional({ description: '完成备注', example: '客户对产品满意，无问题' })
  remark?: string;
}

export class QueryTaskDto {
  @ApiPropertyOptional({ description: '客户ID', example: 1 })
  customerId?: number;

  @ApiPropertyOptional({ description: '任务类型', example: '回访' })
  type?: string;

  @ApiPropertyOptional({ description: '任务状态', enum: TaskStatus, example: 'PENDING' })
  @IsEnum(TaskStatus, { message: '状态不正确' })
  status?: TaskStatus;

  @ApiPropertyOptional({ description: '任务优先级', enum: TaskPriority, example: 'HIGH' })
  @IsEnum(TaskPriority, { message: '优先级不正确' })
  priority?: TaskPriority;

  @ApiPropertyOptional({ description: '负责人ID', example: 1 })
  assignedTo?: number;

  @ApiPropertyOptional({ description: '创建人ID', example: 1 })
  createdBy?: number;

  @ApiPropertyOptional({ description: '截止开始日期', example: '2024-01-01' })
  startDueDate?: string;

  @ApiPropertyOptional({ description: '截止结束日期', example: '2024-12-31' })
  endDueDate?: string;

  @ApiPropertyOptional({ description: '是否只看我的', example: true })
  mine?: boolean;

  @ApiPropertyOptional({ description: '关键词搜索', example: '回访' })
  keyword?: string;

  @ApiPropertyOptional({ description: '页码', example: 1, default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: '每页条数', example: 10, default: 10 })
  pageSize?: number;
}
