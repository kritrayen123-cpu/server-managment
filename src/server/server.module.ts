import { Module } from '@nestjs/common';
import { ServerController } from './server.controller';
import { ServerService } from './server.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { SSHModule } from 'src/ssh/ssh.module';

@Module({
  imports: [PrismaModule, SSHModule],
  controllers: [ServerController],
  providers: [ServerService],
  exports: [ServerService],
})
export class ServerModule {}
