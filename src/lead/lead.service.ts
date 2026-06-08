import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto, UpdateLeadDto, QueryLeadDto, AssignLeadDto, ConvertLeadDto } from './dto/lead.dto';
import { LeadStatus, CustomerStatus } from '@prisma/client';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) {}

  async create(createLeadDto: CreateLeadDto, userId: number) {
    const { tags, ...rest } = createLeadDto;
    const tagsStr = tags ? tags.join(',') : '';
    const status = createLeadDto.assignedTo ? LeadStatus.ASSIGNED : LeadStatus.NEW;

    return this.prisma.lead.create({
      data: {
        ...rest,
        tags: tagsStr,
        status,
        createdBy: userId,
      },
      include: {
        assignee: {
          select: { id: true, name: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async findAll(query: QueryLeadDto) {
    const { keyword, source, status, tag, assignedTo, page = 1, pageSize = 10 } = query;

    const where: any = {};

    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { phone: { contains: keyword } },
        { company: { contains: keyword } },
      ];
    }

    if (source) where.source = source;
    if (status) where.status = status;
    if (tag) where.tags = { contains: tag };
    if (assignedTo) where.assignedTo = assignedTo;

    const [list, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          assignee: {
            select: { id: true, name: true },
          },
          creator: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.lead.count({ where }),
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
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: {
        assignee: {
          select: { id: true, name: true, role: true },
        },
        creator: {
          select: { id: true, name: true },
        },
        followUps: {
          orderBy: { createdAt: 'desc' },
          include: {
            creator: {
              select: { id: true, name: true },
            },
          },
        },
        convertedCustomer: {
          select: { id: true, name: true },
        },
      },
    });

    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    return lead;
  }

  async update(id: number, updateLeadDto: UpdateLeadDto) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    const { tags, ...rest } = updateLeadDto;
    const data: any = { ...rest };

    if (tags) {
      data.tags = tags.join(',');
    }

    return this.prisma.lead.update({
      where: { id },
      data,
      include: {
        assignee: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async remove(id: number) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.followUp.deleteMany({
        where: { leadId: id },
      });
      await tx.lead.delete({ where: { id } });
    });

    return { message: '删除成功' };
  }

  async assign(id: number, assignLeadDto: AssignLeadDto, userId: number) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    if (lead.status === LeadStatus.CONVERTED) {
      throw new BadRequestException('已转化的线索不能分配');
    }

    const user = await this.prisma.user.findUnique({ where: { id: assignLeadDto.assignedTo } });
    if (!user || !user.isActive) {
      throw new BadRequestException('用户不存在或已禁用');
    }

    return this.prisma.lead.update({
      where: { id },
      data: {
        assignedTo: assignLeadDto.assignedTo,
        status: LeadStatus.ASSIGNED,
        remark: assignLeadDto.remark || lead.remark,
      },
      include: {
        assignee: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async returnToPool(id: number, userId: number) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    if (lead.status === LeadStatus.CONVERTED) {
      throw new BadRequestException('已转化的线索不能退回');
    }

    return this.prisma.lead.update({
      where: { id },
      data: {
        assignedTo: null,
        status: LeadStatus.RETURNED,
      },
      include: {
        assignee: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async convert(id: number, convertLeadDto: ConvertLeadDto, userId: number) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) {
      throw new NotFoundException('线索不存在');
    }

    if (lead.status === LeadStatus.CONVERTED) {
      throw new BadRequestException('该线索已转化为客户');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          name: lead.name,
          company: lead.company,
          phone: lead.phone,
          email: lead.email,
          source: lead.source,
          tags: lead.tags,
          status: CustomerStatus.ACTIVE,
          level: convertLeadDto.level || 1,
          remark: convertLeadDto.remark || lead.remark,
          assignedTo: lead.assignedTo,
          createdBy: userId,
        },
      });

      await tx.lead.update({
        where: { id },
        data: {
          status: LeadStatus.CONVERTED,
          convertedCustomerId: customer.id,
        },
      });

      await tx.followUp.updateMany({
        where: { leadId: id },
        data: {
          customerId: customer.id,
          leadId: null,
        },
      });

      return customer;
    });

    return {
      message: '线索已转化为正式客户',
      customerId: result.id,
      customer: result,
    };
  }

  async batchAssign(leadIds: number[], assignedTo: number, userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: assignedTo } });
    if (!user || !user.isActive) {
      throw new BadRequestException('用户不存在或已禁用');
    }

    const leads = await this.prisma.lead.findMany({
      where: {
        id: { in: leadIds },
        status: { not: LeadStatus.CONVERTED },
      },
    });

    if (leads.length !== leadIds.length) {
      throw new BadRequestException('部分线索不存在或已转化');
    }

    await this.prisma.lead.updateMany({
      where: { id: { in: leadIds } },
      data: {
        assignedTo,
        status: LeadStatus.ASSIGNED,
      },
    });

    return { message: `成功分配 ${leadIds.length} 条线索` };
  }
}
