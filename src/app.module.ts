import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ServerModule } from './server/server.module';

@Module({
  imports: [AuthModule, PrismaModule, UserModule, ServerModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
