import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StatisticsService } from './statistics.service';
import { StatisticsQueryDto } from './dto/statistics.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('统计查询')
@Controller('statistics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('sales-funnel')
  @ApiOperation({ summary: '销售漏斗统计' })
  getSalesFunnel(
    @Query() query: StatisticsQueryDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.statisticsService.getSalesFunnel(query, userId);
  }

  @Get('customer-activity')
  @ApiOperation({ summary: '客户活跃度分析' })
  getCustomerActivity(@Query() query: StatisticsQueryDto) {
    return this.statisticsService.getCustomerActivity(query);
  }

  @Get('personal-performance')
  @ApiOperation({ summary: '个人业绩概览' })
  getPersonalPerformance(
    @Query() query: StatisticsQueryDto,
    @CurrentUser('id') userId: number,
  ) {
    return this.statisticsService.getPersonalPerformance(query, userId);
  }

  @Get('dashboard')
  @ApiOperation({ summary: '工作台数据概览' })
  getDashboard(@CurrentUser('id') userId: number) {
    return this.statisticsService.getDashboard(userId);
  }
}
