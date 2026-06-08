import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { FollowUpService } from './follow-up.service';
import { CreateFollowUpDto, UpdateFollowUpDto, QueryFollowUpDto } from './dto/follow-up.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('跟进记录')
@Controller('follow-ups')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FollowUpController {
  constructor(private readonly followUpService: FollowUpService) {}

  @Post()
  @ApiOperation({ summary: '新增跟进记录' })
  create(@Body() createFollowUpDto: CreateFollowUpDto, @CurrentUser('id') userId: number) {
    return this.followUpService.create(createFollowUpDto, userId);
  }

  @Get()
  @ApiOperation({ summary: '查询跟进记录列表' })
  findAll(@Query() query: QueryFollowUpDto) {
    return this.followUpService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: '跟进统计' })
  getStats(
    @Query('customerId') customerId?: number,
    @Query('leadId') leadId?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.followUpService.getStats(customerId, leadId, startDate, endDate);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取跟进记录详情' })
  @ApiParam({ name: 'id', description: '跟进记录ID' })
  findOne(@Param('id') id: string) {
    return this.followUpService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新跟进记录' })
  @ApiParam({ name: 'id', description: '跟进记录ID' })
  update(@Param('id') id: string, @Body() updateFollowUpDto: UpdateFollowUpDto) {
    return this.followUpService.update(+id, updateFollowUpDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除跟进记录' })
  @ApiParam({ name: 'id', description: '跟进记录ID' })
  remove(@Param('id') id: string) {
    return this.followUpService.remove(+id);
  }
}
