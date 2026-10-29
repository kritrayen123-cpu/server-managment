import { Module } from '@nestjs/common';
import { MonitoringController } from './monitoring.controller';
import { MonitoringService } from './monitoring.service';
import { ServerModule } from '../server/server.module';
import { SSHModule } from '../ssh/ssh.module';

@Module({
  imports: [ServerModule, SSHModule],
  controllers: [MonitoringController],
  providers: [MonitoringService],
})
export class MonitoringModule {}