import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto, CompleteTaskDto, QueryTaskDto, GenerateReturnVisitDto } from './dto/task.dto';
import { TaskStatus, TaskPriority } from '@prisma/client';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto, userId: number) {
    const { customerId, dueDate, remindAt, assignedTo, ...rest } = createTaskDto;

    if (customerId) {
      const customer = await this.prisma.customer.findUnique({
        where: { id: customerId },
      });
      if (!customer) {
        throw new NotFoundException('客户不存在');
      }
    }

    if (assignedTo) {
      const user = await this.prisma.user.findUnique({
        where: { id: assignedTo },
      });
      if (!user || !user.isActive) {
        throw new BadRequestException('负责人不存在或已禁用');
      }
    }

    const data: any = {
      ...rest,
      customerId,
      dueDate: new Date(dueDate),
      assignedTo: assignedTo || userId,
      createdBy: userId,
    };

    if (remindAt) {
      data.remindAt = new Date(remindAt);
    }

    return this.prisma.task.create({
      data,
      include: {
        customer: {
          select: { id: true, name: true, phone: true },
        },
        assignee: {
          select: { id: true, name: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async generateReturnVisit(dto: GenerateReturnVisitDto, userId: number) {
    const { customerIds, type, priority = TaskPriority.MEDIUM, startDate, intervalDays = 1 } = dto;

    const customers = await this.prisma.customer.findMany({
      where: {
        id: { in: customerIds },
        isMerged: false,
      },
      select: { id: true, name: true },
    });

    if (customers.length !== customerIds.length) {
      throw new BadRequestException('部分客户不存在');
    }

    const start = new Date(startDate);
    const tasks = [];

    for (let i = 0; i < customers.length; i++) {
      const customer = customers[i];
      const dueDate = new Date(start);
      dueDate.setDate(dueDate.getDate() + i * intervalDays);
      dueDate.setHours(10, 0, 0, 0);

      const remindAt = new Date(dueDate);
      remindAt.setHours(remindAt.getHours() - 1);

      const task = await this.prisma.task.create({
        data: {
          title: `${customer.name} - ${type}`,
          description: `请按时回访客户${customer.name}，了解客户需求和使用情况`,
          customerId: customer.id,
          type,
          priority,
          status: TaskStatus.PENDING,
          dueDate,
          remindAt,
          assignedTo: userId,
          createdBy: userId,
        },
        include: {
          customer: {
            select: { id: true, name: true, phone: true },
          },
          assignee: {
            select: { id: true, name: true },
          },
        },
      });

      tasks.push(task);
    }

    return {
      message: `成功生成 ${tasks.length} 条回访任务`,
      tasks,
    };
  }

  async findAll(query: QueryTaskDto, userId?: number) {
    const {
      customerId,
      type,
      status,
      priority,
      assignedTo,
      createdBy,
      startDueDate,
      endDueDate,
      mine,
      keyword,
      page = 1,
      pageSize = 10,
    } = query;

    const where: any = {};

    if (mine && userId) {
      where.assignedTo = userId;
    } else if (assignedTo) {
      where.assignedTo = assignedTo;
    }

    if (customerId) where.customerId = customerId;
    if (type) where.type = type;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (createdBy) where.createdBy = createdBy;

    if (startDueDate) {
      where.dueDate = { ...where.dueDate, gte: new Date(startDueDate) };
    }
    if (endDueDate) {
      where.dueDate = { ...where.dueDate, lte: new Date(endDueDate + ' 23:59:59') };
    }

    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }],
        include: {
          customer: {
            select: { id: true, name: true, phone: true },
          },
          assignee: {
            select: { id: true, name: true },
          },
          creator: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.task.count({ where }),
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
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        customer: {
          select: { id: true, name: true, phone: true, company: true },
        },
        assignee: {
          select: { id: true, name: true, role: true },
        },
        creator: {
          select: { id: true, name: true },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    return task;
  }

  async update(id: number, updateTaskDto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    const { dueDate, remindAt, ...rest } = updateTaskDto;
    const data: any = { ...rest };

    if (dueDate) {
      data.dueDate = new Date(dueDate);
    }
    if (remindAt) {
      data.remindAt = new Date(remindAt);
    }

    return this.prisma.task.update({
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

  async complete(id: number, completeTaskDto: CompleteTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    if (task.status === TaskStatus.COMPLETED) {
      throw new BadRequestException('任务已完成');
    }

    return this.prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.COMPLETED,
        completedAt: new Date(),
        description: completeTaskDto.remark
          ? task.description + '\n完成备注：' + completeTaskDto.remark
          : task.description,
      },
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

  async remove(id: number) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    await this.prisma.task.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async getMyTasks(userId: number, status?: TaskStatus) {
    const where: any = {
      assignedTo: userId,
    };

    if (status) {
      where.status = status;
    }

    const tasks = await this.prisma.task.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { dueDate: 'asc' }],
      take: 20,
      include: {
        customer: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    const stats = await this.prisma.task.groupBy({
      by: ['status'],
      where: { assignedTo: userId },
      _count: { status: true },
    });

    const statusMap: Record<string, number> = {
      PENDING: 0,
      COMPLETED: 0,
      OVERDUE: 0,
      CANCELLED: 0,
    };

    stats.forEach((stat) => {
      statusMap[stat.status] = stat._count.status;
    });

    return {
      tasks,
      stats: statusMap,
    };
  }
}
