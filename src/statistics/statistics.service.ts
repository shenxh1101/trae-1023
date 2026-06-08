import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatisticsQueryDto } from './dto/statistics.dto';
import { OpportunityStage, CustomerStatus, TaskStatus } from '@prisma/client';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getSalesFunnel(query: StatisticsQueryDto, userId?: number) {
    const { startDate, endDate } = query;

    const where: any = {};

    if (startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(startDate) };
    }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate + ' 23:59:59') };
    }

    if (userId) {
      where.assignedTo = userId;
    }

    const stages = [
      { key: OpportunityStage.INITIAL_CONTACT, name: '初步接触', probability: 10 },
      { key: OpportunityStage.REQUIREMENT_ANALYSIS, name: '需求分析', probability: 30 },
      { key: OpportunityStage.PROPOSAL, name: '方案报价', probability: 50 },
      { key: OpportunityStage.NEGOTIATION, name: '商务谈判', probability: 75 },
      { key: OpportunityStage.CLOSED_WON, name: '成交', probability: 100 },
      { key: OpportunityStage.CLOSED_LOST, name: '流失', probability: 0 },
    ];

    const result = [];
    let totalAmount = 0;
    let totalCount = 0;
    let expectedAmount = 0;

    for (const stage of stages) {
      const [count, amount] = await Promise.all([
        this.prisma.opportunity.count({
          where: { ...where, stage: stage.key },
        }),
        this.prisma.opportunity.aggregate({
          where: { ...where, stage: stage.key },
          _sum: { amount: true },
        }),
      ]);

      const stageAmount = Number(amount._sum.amount || 0);
      const weightedAmount = stageAmount * (stage.probability / 100);

      totalCount += count;
      totalAmount += stageAmount;
      if (stage.key !== OpportunityStage.CLOSED_LOST) {
        expectedAmount += weightedAmount;
      }

      result.push({
        stage: stage.key,
        stageName: stage.name,
        count,
        amount: stageAmount,
        probability: stage.probability,
        weightedAmount,
      });
    }

    const activeStages = result.filter(
      (s) => s.stage !== OpportunityStage.CLOSED_WON && s.stage !== OpportunityStage.CLOSED_LOST,
    );
    const conversionRate =
      totalCount > 0
        ? ((result.find((s) => s.stage === OpportunityStage.CLOSED_WON)?.count || 0) / totalCount) * 100
        : 0;

    return {
      funnel: result,
      summary: {
        totalCount,
        totalAmount,
        expectedAmount,
        conversionRate: Number(conversionRate.toFixed(2)),
        activeCount: activeStages.reduce((sum, s) => sum + s.count, 0),
        activeAmount: activeStages.reduce((sum, s) => sum + s.amount, 0),
      },
    };
  }

  async getCustomerActivity(query: StatisticsQueryDto) {
    const { startDate, endDate } = query;

    const where: any = { isMerged: false };

    if (startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(startDate) };
    }
    if (endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(endDate + ' 23:59:59') };
    }

    const customers = await this.prisma.customer.findMany({
      where,
      include: {
        followUps: {
          where: startDate || endDate ? {
            followUpAt: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate + ' 23:59:59') } : {}),
            },
          } : {},
          orderBy: { followUpAt: 'desc' },
        },
        opportunities: {
          where: startDate || endDate ? {
            createdAt: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate + ' 23:59:59') } : {}),
            },
          } : {},
        },
        tasks: {
          where: startDate || endDate ? {
            createdAt: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate + ' 23:59:59') } : {}),
            },
          } : {},
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const now = new Date();
    const activityList = customers.map((customer) => {
      const followUpCount = customer.followUps.length;
      const opportunityCount = customer.opportunities.length;
      const taskCount = customer.tasks.length;
      const lastFollowUp = customer.followUps[0];

      const lastFollowUpDays = lastFollowUp
        ? Math.floor((now.getTime() - new Date(lastFollowUp.followUpAt).getTime()) / (1000 * 60 * 60 * 24))
        : null;

      let activityLevel = 'low';
      let activityScore = 0;

      activityScore += followUpCount * 10;
      activityScore += opportunityCount * 20;
      activityScore += taskCount * 5;

      if (lastFollowUpDays !== null) {
        if (lastFollowUpDays <= 7) activityScore += 30;
        else if (lastFollowUpDays <= 30) activityScore += 15;
        else if (lastFollowUpDays <= 90) activityScore += 5;
      }

      if (activityScore >= 50) activityLevel = 'high';
      else if (activityScore >= 20) activityLevel = 'medium';

      return {
        customerId: customer.id,
        customerName: customer.name,
        company: customer.company,
        phone: customer.phone,
        tags: customer.tags ? customer.tags.split(',') : [],
        status: customer.status,
        followUpCount,
        opportunityCount,
        taskCount,
        lastFollowUpAt: lastFollowUp?.followUpAt || null,
        lastFollowUpDays,
        activityLevel,
        activityScore,
      };
    });

    const levelStats = {
      high: activityList.filter((c) => c.activityLevel === 'high').length,
      medium: activityList.filter((c) => c.activityLevel === 'medium').length,
      low: activityList.filter((c) => c.activityLevel === 'low').length,
    };

    const needFollowUp = activityList.filter(
      (c) => c.lastFollowUpDays === null || c.lastFollowUpDays > 30,
    ).length;

    return {
      list: activityList,
      summary: {
        totalCustomers: customers.length,
        ...levelStats,
        needFollowUp,
        avgFollowUpCount:
          customers.length > 0
            ? Number((activityList.reduce((sum, c) => sum + c.followUpCount, 0) / customers.length).toFixed(1))
            : 0,
      },
    };
  }

  async getPersonalPerformance(query: StatisticsQueryDto, userId: number) {
    const targetUserId = query.userId || userId;
    const { startDate, endDate } = query;

    const dateWhere: any = {};
    if (startDate) {
      dateWhere.gte = new Date(startDate);
    }
    if (endDate) {
      dateWhere.lte = new Date(endDate + ' 23:59:59');
    }

    const baseWhere = {
      ...(Object.keys(dateWhere).length > 0 ? { createdAt: dateWhere } : {}),
    };

    const [
      customerCount,
      leadCount,
      leadConvertedCount,
      followUpCount,
      opportunityCount,
      wonOpportunities,
      taskCount,
      completedTasks,
    ] = await Promise.all([
      this.prisma.customer.count({
        where: { ...baseWhere, assignedTo: targetUserId, isMerged: false },
      }),
      this.prisma.lead.count({
        where: { ...baseWhere, assignedTo: targetUserId },
      }),
      this.prisma.lead.count({
        where: {
          ...baseWhere,
          assignedTo: targetUserId,
          status: 'CONVERTED',
        },
      }),
      this.prisma.followUp.count({
        where: { ...baseWhere, createdBy: targetUserId },
      }),
      this.prisma.opportunity.count({
        where: { ...baseWhere, assignedTo: targetUserId },
      }),
      this.prisma.opportunity.aggregate({
        where: {
          ...baseWhere,
          assignedTo: targetUserId,
          stage: OpportunityStage.CLOSED_WON,
        },
        _sum: { amount: true },
        _count: { stage: true },
      }),
      this.prisma.task.count({
        where: { ...baseWhere, assignedTo: targetUserId },
      }),
      this.prisma.task.count({
        where: {
          ...baseWhere,
          assignedTo: targetUserId,
          status: TaskStatus.COMPLETED,
        },
      }),
    ]);

    const leadConversionRate = leadCount > 0 ? (leadConvertedCount / leadCount) * 100 : 0;
    const taskCompletionRate = taskCount > 0 ? (completedTasks / taskCount) * 100 : 0;

    const monthlyData = await this.getMonthlyData(targetUserId, startDate, endDate);

    const ranking = await this.getSalesRanking(startDate, endDate);
    const myRank = ranking.findIndex((r) => r.userId === targetUserId) + 1;

    return {
      overview: {
        customerCount,
        leadCount,
        leadConvertedCount,
        leadConversionRate: Number(leadConversionRate.toFixed(2)),
        followUpCount,
        opportunityCount,
        wonDealCount: wonOpportunities._count.stage || 0,
        wonDealAmount: Number(wonOpportunities._sum.amount || 0),
        taskCount,
        completedTasks,
        taskCompletionRate: Number(taskCompletionRate.toFixed(2)),
        myRank,
        totalSalespeople: ranking.length,
      },
      monthlyData,
      ranking: ranking.slice(0, 10),
    };
  }

  private async getMonthlyData(userId: number, startDate?: string, endDate?: string) {
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const end = endDate ? new Date(endDate) : now;

    const months = [];
    const current = new Date(start);

    while (current <= end) {
      const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
      const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0, 23, 59, 59);

      const monthData = await Promise.all([
        this.prisma.customer.count({
          where: {
            assignedTo: userId,
            isMerged: false,
            createdAt: { gte: monthStart, lte: monthEnd },
          },
        }),
        this.prisma.followUp.count({
          where: {
            createdBy: userId,
            createdAt: { gte: monthStart, lte: monthEnd },
          },
        }),
        this.prisma.opportunity.aggregate({
          where: {
            assignedTo: userId,
            stage: OpportunityStage.CLOSED_WON,
            createdAt: { gte: monthStart, lte: monthEnd },
          },
          _sum: { amount: true },
          _count: { stage: true },
        }),
      ]);

      months.push({
        month: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`,
        newCustomers: monthData[0],
        followUps: monthData[1],
        wonDeals: monthData[2]._count.stage || 0,
        wonAmount: Number(monthData[2]._sum.amount || 0),
      });

      current.setMonth(current.getMonth() + 1);
    }

    return months;
  }

  private async getSalesRanking(startDate?: string, endDate?: string) {
    const dateWhere: any = {};
    if (startDate) {
      dateWhere.gte = new Date(startDate);
    }
    if (endDate) {
      dateWhere.lte = new Date(endDate + ' 23:59:59');
    }

    const wonOpportunities = await this.prisma.opportunity.findMany({
      where: {
        stage: OpportunityStage.CLOSED_WON,
        ...(Object.keys(dateWhere).length > 0 ? { createdAt: dateWhere } : {}),
      },
      select: {
        assignedTo: true,
        amount: true,
      },
    });

    const userStats: Record<number, { amount: number; count: number }> = {};

    for (const opp of wonOpportunities) {
      if (opp.assignedTo) {
        if (!userStats[opp.assignedTo]) {
          userStats[opp.assignedTo] = { amount: 0, count: 0 };
        }
        userStats[opp.assignedTo].amount += Number(opp.amount);
        userStats[opp.assignedTo].count += 1;
      }
    }

    const ranking = await Promise.all(
      Object.entries(userStats).map(async ([userId, stats]) => {
        const user = await this.prisma.user.findUnique({
          where: { id: Number(userId) },
          select: { id: true, name: true },
        });
        return {
          userId: Number(userId),
          userName: user?.name || '未知',
          wonAmount: Number(stats.amount.toFixed(2)),
          wonCount: stats.count,
        };
      }),
    );

    return ranking.sort((a, b) => b.wonAmount - a.wonAmount);
  }

  async getDashboard(userId: number) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalCustomers, totalLeads, totalOpportunities, todayTasks, upcomingTasks] = await Promise.all([
      this.prisma.customer.count({ where: { assignedTo: userId, isMerged: false } }),
      this.prisma.lead.count({ where: { assignedTo: userId, status: { not: 'CONVERTED' } } }),
      this.prisma.opportunity.aggregate({
        where: {
          assignedTo: userId,
          stage: { notIn: [OpportunityStage.CLOSED_WON, OpportunityStage.CLOSED_LOST] },
        },
        _sum: { amount: true },
        _count: { stage: true },
      }),
      this.prisma.task.count({
        where: {
          assignedTo: userId,
          status: TaskStatus.PENDING,
          dueDate: {
            gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
          },
        },
      }),
      this.prisma.task.findMany({
        where: {
          assignedTo: userId,
          status: TaskStatus.PENDING,
          dueDate: {
            gte: now,
            lt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
          },
        },
        take: 5,
        orderBy: { dueDate: 'asc' },
        include: {
          customer: { select: { id: true, name: true, phone: true } },
        },
      }),
    ]);

    const monthStats = await this.getPersonalPerformance(
      {
        startDate: startOfMonth.toISOString().split('T')[0],
        endDate: now.toISOString().split('T')[0],
      },
      userId,
    );

    return {
      keyMetrics: {
        totalCustomers,
        totalLeads,
        activeOpportunities: totalOpportunities._count.stage || 0,
        pipelineAmount: Number(totalOpportunities._sum.amount || 0),
        todayTasks,
        upcomingTasks: upcomingTasks.length,
        monthWonAmount: monthStats.overview.wonDealAmount,
        monthWonCount: monthStats.overview.wonDealCount,
      },
      upcomingTasks,
      monthlyTrend: monthStats.monthlyData,
    };
  }
}
