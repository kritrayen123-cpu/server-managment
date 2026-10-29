import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ServerModule } from './server/server.module';
import { JobModule } from './job/job.module';
import { BullModule } from '@nestjs/bullmq';
import { TechInstallModule } from './tech-install/tech-install.module';
import { GitRepoModule } from './git-repo/git-repo.module';
import { ConfigFileModule } from './config-file/config-file.module';
import { MonitoringModule } from './monitoring/monitoring.module';

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    UserModule,
    ServerModule,
    JobModule,
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    TechInstallModule,
    GitRepoModule,
    ConfigFileModule,
    MonitoringModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
