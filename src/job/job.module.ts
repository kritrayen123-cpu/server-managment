import { Module, forwardRef } from '@nestjs/common';
import { JobController } from './job.controller';
import { JobService } from './job.service';
import { JobsProcessor } from './job.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { BullModule } from '@nestjs/bullmq';
import { TechInstallModule } from '../tech-install/tech-install.module';
import { ServerModule } from '../server/server.module';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({ name: 'jobs' }),
    forwardRef(() => TechInstallModule),
    ServerModule,
  ],
  controllers: [JobController],
  providers: [JobService, JobsProcessor],
  exports: [JobService],
})
export class JobModule {}