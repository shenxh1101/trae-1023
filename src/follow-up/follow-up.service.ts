import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFollowUpDto, UpdateFollowUpDto, QueryFollowUpDto } from './dto/follow-up.dto';
import { LeadStatus } from '@prisma/client';

@Injectable()
export class FollowUpService {
  constructor(private prisma: PrismaService) {}

  async create(createFollowUpDto: CreateFollowUpDto, userId: number) {
    const { customerId, leadId } = createFollowUpDto;

    if (!customerId && !leadId) {
      throw new BadRequestException('必须指定客户ID或线索ID');
    }

    if (customerId) {
      const customer = await this.prisma.customer.findUnique({
        where: { id: customerId },
      });
      if (!customer) {
        throw new NotFoundException('客户不存在');
      }
    }

    if (leadId) {
      const lead = await this.prisma.lead.findUnique({
        where: { id: leadId },
      });
      if (!lead) {
        throw new NotFoundException('线索不存在');
      }
      if (lead.status === LeadStatus.CONVERTED && !customerId) {
        throw new BadRequestException('该线索已转化为客户，请关联客户ID');
      }
    }

    const followUp = await this.prisma.followUp.create({
      data: {
        ...createFollowUpDto,
        followUpAt: new Date(createFollowUpDto.followUpAt),
        createdBy: userId,
      },
      include: {
        customer: {
          select: { id: true, name: true, phone: true },
        },
        lead: {
          select: { id: true, name: true, phone: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });

    if (leadId) {
      await this.prisma.lead.update({
        where: { id: leadId },
        data: { status: LeadStatus.FOLLOWING },
      });
    }

    return followUp;
  }

  async findAll(query: QueryFollowUpDto) {
    const {
      customerId,
      leadId,
      type,
      createdBy,
      startDate,
      endDate,
      keyword,
      page = 1,
      pageSize = 10,
    } = query;

    const where: any = {};

    if (customerId) where.customerId = customerId;
    if (leadId) where.leadId = leadId;
    if (type) where.type = type;
    if (createdBy) where.createdBy = createdBy;

    if (startDate) {
      where.followUpAt = { ...where.followUpAt, gte: new Date(startDate) };
    }
    if (endDate) {
      where.followUpAt = { ...where.followUpAt, lte: new Date(endDate + ' 23:59:59') };
    }

    if (keyword) {
      where.OR = [
        { content: { contains: keyword } },
        { result: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.followUp.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { followUpAt: 'desc' },
        include: {
          customer: {
            select: { id: true, name: true, phone: true },
          },
          lead: {
            select: { id: true, name: true, phone: true },
          },
          creator: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.followUp.count({ where }),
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
    const followUp = await this.prisma.followUp.findUnique({
      where: { id },
      include: {
        customer: {
          select: { id: true, name: true, phone: true, company: true },
        },
        lead: {
          select: { id: true, name: true, phone: true, company: true },
        },
        creator: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    if (!followUp) {
      throw new NotFoundException('跟进记录不存在');
    }

    return followUp;
  }

  async update(id: number, updateFollowUpDto: UpdateFollowUpDto) {
    const followUp = await this.prisma.followUp.findUnique({ where: { id } });
    if (!followUp) {
      throw new NotFoundException('跟进记录不存在');
    }

    const data: any = { ...updateFollowUpDto };
    if (updateFollowUpDto.followUpAt) {
      data.followUpAt = new Date(updateFollowUpDto.followUpAt);
    }

    return this.prisma.followUp.update({
      where: { id },
      data,
      include: {
        customer: {
          select: { id: true, name: true },
        },
        lead: {
          select: { id: true, name: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async remove(id: number) {
    const followUp = await this.prisma.followUp.findUnique({ where: { id } });
    if (!followUp) {
      throw new NotFoundException('跟进记录不存在');
    }

    await this.prisma.followUp.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async getStats(customerId?: number, leadId?: number, startDate?: string, endDate?: string) {
    const where: any = {};

    if (customerId) where.customerId = customerId;
    if (leadId) where.leadId = leadId;
    if (startDate) {
      where.followUpAt = { ...where.followUpAt, gte: new Date(startDate) };
    }
    if (endDate) {
      where.followUpAt = { ...where.followUpAt, lte: new Date(endDate + ' 23:59:59') };
    }

    const [total, typeStats] = await Promise.all([
      this.prisma.followUp.count({ where }),
      this.prisma.followUp.groupBy({
        by: ['type'],
        where,
        _count: { type: true },
      }),
    ]);

    const typeMap: Record<string, number> = {
      CALL: 0,
      VISIT: 0,
      EMAIL: 0,
      OTHER: 0,
    };

    typeStats.forEach((stat) => {
      typeMap[stat.type] = stat._count.type;
    });

    return {
      total,
      byType: typeMap,
    };
  }
}
