import { Module, forwardRef } from '@nestjs/common';
import { TechInstallController } from './tech-install.controller';
import { TechInstallService } from './tech-install.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JobModule } from '../job/job.module';

@Module({
  imports: [PrismaModule, forwardRef(() => JobModule)],
  controllers: [TechInstallController],
  providers: [TechInstallService],
  exports: [TechInstallService],
})
export class TechInstallModule {}