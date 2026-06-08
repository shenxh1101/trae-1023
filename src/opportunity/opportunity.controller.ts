import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OpportunityService } from './opportunity.service';
import { CreateOpportunityDto, UpdateOpportunityDto, ChangeStageDto, QueryOpportunityDto } from './dto/opportunity.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('商机阶段')
@Controller('opportunities')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OpportunityController {
  constructor(private readonly opportunityService: OpportunityService) {}

  @Post()
  @ApiOperation({ summary: '新增商机' })
  create(@Body() createOpportunityDto: CreateOpportunityDto, @CurrentUser('id') userId: number) {
    return this.opportunityService.create(createOpportunityDto, userId);
  }

  @Get()
  @ApiOperation({ summary: '查询商机列表' })
  findAll(@Query() query: QueryOpportunityDto) {
    return this.opportunityService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取商机详情' })
  @ApiParam({ name: 'id', description: '商机ID' })
  findOne(@Param('id') id: string) {
    return this.opportunityService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新商机信息' })
  @ApiParam({ name: 'id', description: '商机ID' })
  update(
    @Param('id') id: string,
    @Body() updateOpportunityDto: UpdateOpportunityDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.opportunityService.update(+id, updateOpportunityDto, userId);
  }

  @Post(':id/change-stage')
  @ApiOperation({ summary: '变更商机阶段' })
  @ApiParam({ name: 'id', description: '商机ID' })
  changeStage(
    @Param('id') id: string,
    @Body() changeStageDto: ChangeStageDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.opportunityService.changeStage(+id, changeStageDto, userId);
  }

  @Get(':id/stage-history')
  @ApiOperation({ summary: '获取商机阶段变更历史' })
  @ApiParam({ name: 'id', description: '商机ID' })
  getStageHistory(@Param('id') id: string) {
    return this.opportunityService.getStageHistory(+id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商机' })
  @ApiParam({ name: 'id', description: '商机ID' })
  remove(@Param('id') id: string) {
    return this.opportunityService.remove(+id);
  }
}
