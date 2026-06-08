import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import { CreateCustomerDto, UpdateCustomerDto, MergeCustomerDto, QueryCustomerDto } from './dto/customer.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('客户档案')
@Controller('customers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @ApiOperation({ summary: '新增客户' })
  create(@Body() createCustomerDto: CreateCustomerDto, @CurrentUser('id') userId: number) {
    return this.customerService.create(createCustomerDto, userId);
  }

  @Get()
  @ApiOperation({ summary: '查询客户列表' })
  findAll(@Query() query: QueryCustomerDto) {
    return this.customerService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取客户详情' })
  @ApiParam({ name: 'id', description: '客户ID' })
  findOne(@Param('id') id: string) {
    return this.customerService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新客户信息' })
  @ApiParam({ name: 'id', description: '客户ID' })
  update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customerService.update(+id, updateCustomerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除客户' })
  @ApiParam({ name: 'id', description: '客户ID' })
  remove(@Param('id') id: string) {
    return this.customerService.remove(+id);
  }

  @Post('merge')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '合并重复客户' })
  merge(@Body() mergeCustomerDto: MergeCustomerDto, @CurrentUser('id') userId: number) {
    return this.customerService.merge(mergeCustomerDto, userId);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: '分配客户负责人' })
  @ApiParam({ name: 'id', description: '客户ID' })
  assign(
    @Param('id') id: string,
    @Body('assignedTo') assignedTo: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.customerService.assign(+id, assignedTo, userId);
  }
}
