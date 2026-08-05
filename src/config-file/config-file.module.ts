import { Module } from '@nestjs/common';
import { ConfigFileController } from './config-file.controller';
import { ConfigFileService } from './config-file.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ConfigFileController],
  providers: [ConfigFileService],
  exports: [ConfigFileService],
})
export class ConfigFileModule {}
