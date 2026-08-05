import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGitRepoDto } from '../dtos/create-git-repo.dto';

@Injectable()
export class GitRepoService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, serverId: string, dto: CreateGitRepoDto) {
    // Verify server belongs to user
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.gitRepo.create({
      data: {
        server_id: serverId,
        repo_url: dto.repo_url,
        branch: dto.branch || 'main',
        local_path: dto.local_path,
        status: 'IDLE',
      },
    });
  }

  async findAll(userId: string, serverId: string) {
    // Verify server belongs to user
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.gitRepo.findMany({
      where: { server_id: serverId },
      orderBy: { last_deployed: 'desc' },
    });
  }

  async findOne(userId: string, serverId: string, repoId: string) {
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    const repo = await this.prisma.gitRepo.findFirst({
      where: { id: repoId, server_id: serverId },
    });
    if (!repo) throw new NotFoundException('Repository not found');

    return repo;
  }

  async remove(userId: string, serverId: string, repoId: string) {
    await this.findOne(userId, serverId, repoId);

    return this.prisma.gitRepo.delete({
      where: { id: repoId },
    });
  }

  async updateStatus(repoId: string, status: string) {
    return this.prisma.gitRepo.update({
      where: { id: repoId },
      data: { status: status as any },
    });
  }
}
