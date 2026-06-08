import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto, UpdateCustomerDto, MergeCustomerDto, QueryCustomerDto } from './dto/customer.dto';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async create(createCustomerDto: CreateCustomerDto, userId: number) {
    const { tags, ...rest } = createCustomerDto;
    const tagsStr = tags ? tags.join(',') : '';

    return this.prisma.customer.create({
      data: {
        ...rest,
        tags: tagsStr,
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

  async findAll(query: QueryCustomerDto) {
    const { keyword, source, status, tag, assignedTo, page = 1, pageSize = 10 } = query;

    const where: any = {
      isMerged: false,
    };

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
      this.prisma.customer.findMany({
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
      this.prisma.customer.count({ where }),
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
    const customer = await this.prisma.customer.findUnique({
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
          take: 5,
          include: {
            creator: {
              select: { id: true, name: true },
            },
          },
        },
        opportunities: {
          orderBy: { createdAt: 'desc' },
          include: {
            assignee: {
              select: { id: true, name: true },
            },
          },
        },
        tasks: {
          orderBy: { dueDate: 'asc' },
          where: { status: { not: 'COMPLETED' } },
          take: 5,
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    return customer;
  }

  async update(id: number, updateCustomerDto: UpdateCustomerDto) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    const { tags, ...rest } = updateCustomerDto;
    const data: any = { ...rest };

    if (tags) {
      data.tags = tags.join(',');
    }

    return this.prisma.customer.update({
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
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    await this.prisma.customer.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async merge(mergeCustomerDto: MergeCustomerDto, userId: number) {
    const { targetId, sourceIds } = mergeCustomerDto;

    if (sourceIds.includes(targetId)) {
      throw new BadRequestException('目标客户不能在源客户列表中');
    }

    const targetCustomer = await this.prisma.customer.findUnique({ where: { id: targetId } });
    if (!targetCustomer) {
      throw new NotFoundException('目标客户不存在');
    }

    const sourceCustomers = await this.prisma.customer.findMany({
      where: { id: { in: sourceIds } },
    });

    if (sourceCustomers.length !== sourceIds.length) {
      throw new NotFoundException('部分源客户不存在');
    }

    await this.prisma.$transaction(async (tx) => {
      for (const sourceId of sourceIds) {
        await tx.followUp.updateMany({
          where: { customerId: sourceId },
          data: { customerId: targetId },
        });

        await tx.opportunity.updateMany({
          where: { customerId: sourceId },
          data: { customerId: targetId },
        });

        await tx.task.updateMany({
          where: { customerId: sourceId },
          data: { customerId: targetId },
        });

        await tx.customer.update({
          where: { id: sourceId },
          data: {
            isMerged: true,
            mergedFrom: targetId,
          },
        });
      }

      const allTags = [
        ...(targetCustomer.tags ? targetCustomer.tags.split(',') : []),
        ...sourceCustomers.flatMap((c) => (c.tags ? c.tags.split(',') : [])),
      ];
      const uniqueTags = [...new Set(allTags)].filter(Boolean);

      await tx.customer.update({
        where: { id: targetId },
        data: {
          tags: uniqueTags.join(','),
        },
      });
    });

    return { message: '合并成功', targetId };
  }

  async assign(id: number, assignedTo: number, userId: number) {
    const customer = await this.prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException('客户不存在');
    }

    const user = await this.prisma.user.findUnique({ where: { id: assignedTo } });
    if (!user || !user.isActive) {
      throw new BadRequestException('用户不存在或已禁用');
    }

    return this.prisma.customer.update({
      where: { id },
      data: { assignedTo },
      include: {
        assignee: {
          select: { id: true, name: true },
        },
      },
    });
  }
}
