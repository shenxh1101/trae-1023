import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto, CompleteTaskDto, QueryTaskDto, GenerateReturnVisitDto } from './dto/task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { TaskStatus } from '@prisma/client';

@ApiTags('任务提醒')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @ApiOperation({ summary: '新增任务' })
  create(@Body() createTaskDto: CreateTaskDto, @CurrentUser('id') userId: number) {
    return this.taskService.create(createTaskDto, userId);
  }

  @Post('generate-return-visit')
  @ApiOperation({ summary: '批量生成回访提醒任务' })
  generateReturnVisit(
    @Body() dto: GenerateReturnVisitDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.taskService.generateReturnVisit(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: '查询任务列表' })
  findAll(@Query() query: QueryTaskDto, @CurrentUser('id') userId: number) {
    return this.taskService.findAll(query, userId);
  }

  @Get('my')
  @ApiOperation({ summary: '获取我的任务' })
  getMyTasks(
    @CurrentUser('id') userId: number,
    @Query('status') status?: TaskStatus,
  ) {
    return this.taskService.getMyTasks(userId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取任务详情' })
  @ApiParam({ name: 'id', description: '任务ID' })
  findOne(@Param('id') id: string) {
    return this.taskService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新任务' })
  @ApiParam({ name: 'id', description: '任务ID' })
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.taskService.update(+id, updateTaskDto);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成任务' })
  @ApiParam({ name: 'id', description: '任务ID' })
  complete(
    @Param('id') id: string,
    @Body() completeTaskDto: CompleteTaskDto,
  ) {
    return this.taskService.complete(+id, completeTaskDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除任务' })
  @ApiParam({ name: 'id', description: '任务ID' })
  remove(@Param('id') id: string) {
    return this.taskService.remove(+id);
  }
}
