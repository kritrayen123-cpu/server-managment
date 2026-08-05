import { Module } from '@nestjs/common';
import { GitRepoController } from './git-repo.controller';
import { GitRepoService } from './git-repo.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JobModule } from '../job/job.module';

@Module({
  imports: [PrismaModule, JobModule],
  controllers: [GitRepoController],
  providers: [GitRepoService],
  exports: [GitRepoService],
})
export class GitRepoModule {}
