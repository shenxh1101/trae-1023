import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { LeadService } from './lead.service';
import { CreateLeadDto, UpdateLeadDto, QueryLeadDto, AssignLeadDto, ConvertLeadDto } from './dto/lead.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('线索池')
@Controller('leads')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post()
  @ApiOperation({ summary: '新增线索' })
  create(@Body() createLeadDto: CreateLeadDto, @CurrentUser('id') userId: number) {
    return this.leadService.create(createLeadDto, userId);
  }

  @Get()
  @ApiOperation({ summary: '查询线索列表' })
  findAll(@Query() query: QueryLeadDto) {
    return this.leadService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取线索详情' })
  @ApiParam({ name: 'id', description: '线索ID' })
  findOne(@Param('id') id: string) {
    return this.leadService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新线索信息' })
  @ApiParam({ name: 'id', description: '线索ID' })
  update(@Param('id') id: string, @Body() updateLeadDto: UpdateLeadDto) {
    return this.leadService.update(+id, updateLeadDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除线索' })
  @ApiParam({ name: 'id', description: '线索ID' })
  remove(@Param('id') id: string) {
    return this.leadService.remove(+id);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: '分配线索' })
  @ApiParam({ name: 'id', description: '线索ID' })
  assign(
    @Param('id') id: string,
    @Body() assignLeadDto: AssignLeadDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.leadService.assign(+id, assignLeadDto, userId);
  }

  @Post(':id/return')
  @ApiOperation({ summary: '退回线索到线索池' })
  @ApiParam({ name: 'id', description: '线索ID' })
  returnToPool(@Param('id') id: string, @CurrentUser('id') userId: number) {
    return this.leadService.returnToPool(+id, userId);
  }

  @Post(':id/convert')
  @ApiOperation({ summary: '线索转为正式客户' })
  @ApiParam({ name: 'id', description: '线索ID' })
  convert(
    @Param('id') id: string,
    @Body() convertLeadDto: ConvertLeadDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.leadService.convert(+id, convertLeadDto, userId);
  }

  @Post('batch-assign')
  @ApiOperation({ summary: '批量分配线索' })
  batchAssign(
    @Body('leadIds') leadIds: number[],
    @Body('assignedTo') assignedTo: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.leadService.batchAssign(leadIds, assignedTo, userId);
  }
}
