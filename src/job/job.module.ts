import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { JobService } from './job.service';
import { JobController } from './job.controller';
import { JobsProcessor } from './job.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { ServerModule } from '../server/server.module';

@Module({
  imports: [
    PrismaModule,
    ServerModule,  
    BullModule.registerQueue({
      name: 'jobs',  
    }),
  ],
  controllers: [JobController],
  providers: [JobService, JobsProcessor],
  exports: [JobService],
})
export class JobModule {}