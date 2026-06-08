import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOpportunityDto, UpdateOpportunityDto, ChangeStageDto, QueryOpportunityDto } from './dto/opportunity.dto';
import { OpportunityStage } from '@prisma/client';

@Injectable()
export class OpportunityService {
  constructor(private prisma: PrismaService) {}

  async create(createOpportunityDto: CreateOpportunityDto, userId: number) {
    const { customerId, expectedCloseDate, ...rest } = createOpportunityDto;

    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    const data: any = {
      ...rest,
      customerId,
      createdBy: userId,
    };

    if (expectedCloseDate) {
      data.expectedCloseDate = new Date(expectedCloseDate);
    }

    const opportunity = await this.prisma.opportunity.create({
      data,
      include: {
        customer: {
          select: { id: true, name: true, company: true },
        },
        assignee: {
          select: { id: true, name: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });

    await this.prisma.opportunityStageHistory.create({
      data: {
        opportunityId: opportunity.id,
        toStage: opportunity.stage,
        changedBy: userId,
        remark: '创建商机',
      },
    });

    return opportunity;
  }

  async findAll(query: QueryOpportunityDto) {
    const {
      customerId,
      stage,
      assignedTo,
      createdBy,
      minAmount,
      maxAmount,
      startExpectedDate,
      endExpectedDate,
      keyword,
      page = 1,
      pageSize = 10,
    } = query;

    const where: any = {};

    if (customerId) where.customerId = customerId;
    if (stage) where.stage = stage;
    if (assignedTo) where.assignedTo = assignedTo;
    if (createdBy) where.createdBy = createdBy;

    if (minAmount !== undefined) {
      where.amount = { ...where.amount, gte: minAmount };
    }
    if (maxAmount !== undefined) {
      where.amount = { ...where.amount, lte: maxAmount };
    }

    if (startExpectedDate) {
      where.expectedCloseDate = { ...where.expectedCloseDate, gte: new Date(startExpectedDate) };
    }
    if (endExpectedDate) {
      where.expectedCloseDate = { ...where.expectedCloseDate, lte: new Date(endExpectedDate + ' 23:59:59') };
    }

    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { remark: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.opportunity.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: { id: true, name: true, company: true },
          },
          assignee: {
            select: { id: true, name: true },
          },
          creator: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.opportunity.count({ where }),
    ]);

    return {
      list,
      total,
      page: Number(page),
      pageSize: Number(pageSize),
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: number) {
    const opportunity = await this.prisma.opportunity.findUnique({
      where: { id },
      include: {
        customer: {
          select: { id: true, name: true, company: true, phone: true },
        },
        assignee: {
          select: { id: true, name: true, role: true },
        },
        creator: {
          select: { id: true, name: true },
        },
        stageHistories: {
          orderBy: { createdAt: 'desc' },
          include: {
            changer: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!opportunity) {
      throw new NotFoundException('商机不存在');
    }

    return opportunity;
  }

  async update(id: number, updateOpportunityDto: UpdateOpportunityDto, userId: number) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity) {
      throw new NotFoundException('商机不存在');
    }

    const { stage, expectedCloseDate, ...rest } = updateOpportunityDto;
    const data: any = { ...rest };

    if (expectedCloseDate) {
      data.expectedCloseDate = new Date(expectedCloseDate);
    }

    if (stage && stage !== opportunity.stage) {
      data.stage = stage;
      await this.prisma.opportunityStageHistory.create({
        data: {
          opportunityId: id,
          fromStage: opportunity.stage,
          toStage: stage,
          changedBy: userId,
          remark: '更新商机信息时变更阶段',
        },
      });
    }

    return this.prisma.opportunity.update({
      where: { id },
      data,
      include: {
        customer: {
          select: { id: true, name: true },
        },
        assignee: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async changeStage(id: number, changeStageDto: ChangeStageDto, userId: number) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity) {
      throw new NotFoundException('商机不存在');
    }

    if (opportunity.stage === changeStageDto.toStage) {
      throw new BadRequestException('商机已在该阶段');
    }

    if (opportunity.stage === OpportunityStage.CLOSED_WON || opportunity.stage === OpportunityStage.CLOSED_LOST) {
      throw new BadRequestException('已结束的商机不能变更阶段');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.opportunity.update({
        where: { id },
        data: { stage: changeStageDto.toStage },
        include: {
          customer: {
            select: { id: true, name: true },
          },
          assignee: {
            select: { id: true, name: true },
          },
        },
      });

      await tx.opportunityStageHistory.create({
        data: {
          opportunityId: id,
          fromStage: opportunity.stage,
          toStage: changeStageDto.toStage,
          changedBy: userId,
          remark: changeStageDto.remark,
        },
      });

      return updated;
    });

    return result;
  }

  async remove(id: number) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity) {
      throw new NotFoundException('商机不存在');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.opportunityStageHistory.deleteMany({
        where: { opportunityId: id },
      });
      await tx.opportunity.delete({ where: { id } });
    });

    return { message: '删除成功' };
  }

  async getStageHistory(id: number) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity) {
      throw new NotFoundException('商机不存在');
    }

    return this.prisma.opportunityStageHistory.findMany({
      where: { opportunityId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        changer: {
          select: { id: true, name: true },
        },
      },
    });
  }
}
