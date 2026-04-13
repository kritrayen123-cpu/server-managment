import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prismaClient: PrismaClient;

  constructor() {
    this.prismaClient = new PrismaClient({
      log: [
        {
          emit: 'stdout',
          level: 'error',
        },
      ],
    });
  }

  async onModuleInit() {
    await this.prismaClient.$connect();
  }

  async onModuleDestroy() {
    await this.prismaClient.$disconnect();
  }

  // Expose prisma models
  get user() {
    return this.prismaClient.user;
  }

  get server() {
    return this.prismaClient.server;
  }

  get job() {
    return this.prismaClient.job;
  }

  get techInstall() {
    return this.prismaClient.techInstall;
  }

  get gitRepo() {
    return this.prismaClient.gitRepo;
  }

  get configFile() {
    return this.prismaClient.configFile;
  }
}