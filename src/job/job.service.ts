import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateJobDto } from '../dtos/create-job.dto';

@Injectable()
export class JobService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('jobs') private jobsQueue: Queue,
  ) {}

  async create(userId: string, dto: CreateJobDto, extra: Record<string, any> = {}) {
    const job = await this.prisma.job.create({
      data: {
        server_id: dto.server_id,
        type: dto.type,
        status: 'PENDING',
      },
    });

    await this.jobsQueue.add('execute', {
      jobId: job.id,
      serverId: dto.server_id,
      userId,
      command: dto.command,
      type: dto.type,
      ...extra,
    });

    return job;
  }

  // GET ALL jobs for a server
  async findAll(serverId: string) {
    return this.prisma.job.findMany({
      where: { server_id: serverId },
      orderBy: { created_at: 'desc' },
    });
  }

  // GET ONE job
  async findOne(jobId: string) {
    return this.prisma.job.findUnique({
      where: { id: jobId },
    });
  }
}