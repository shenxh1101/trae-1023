import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CustomerModule } from './customer/customer.module';
import { LeadModule } from './lead/lead.module';
import { FollowUpModule } from './follow-up/follow-up.module';
import { OpportunityModule } from './opportunity/opportunity.module';
import { TaskModule } from './task/task.module';
import { StatisticsModule } from './statistics/statistics.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CustomerModule,
    LeadModule,
    FollowUpModule,
    OpportunityModule,
    TaskModule,
    StatisticsModule,
  ],
})
export class AppModule {}
