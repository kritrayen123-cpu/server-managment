import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTechInstallDto } from '../dtos/create-tech-install.dto';

@Injectable()
export class TechInstallService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, serverId: string, dto: CreateTechInstallDto) {
    // Verify server belongs to user
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.techInstall.create({
      data: {
        server_id: serverId,
        tech_name: dto.tech_name,
        version: dto.version,
        status: 'PENDING',
      },
    });
  }

  async findAll(userId: string, serverId: string) {
    // Verify server belongs to user
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.techInstall.findMany({
      where: { server_id: serverId },
      orderBy: { installed_at: 'desc' },
    });
  }

  async findOne(userId: string, serverId: string, techId: string) {
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    const tech = await this.prisma.techInstall.findFirst({
      where: { id: techId, server_id: serverId },
    });
    if (!tech) throw new NotFoundException('Technology not found');

    return tech;
  }

  async remove(userId: string, serverId: string, techId: string) {
    await this.findOne(userId, serverId, techId);

    return this.prisma.techInstall.delete({
      where: { id: techId },
    });
  }

  async updateStatus(techId: string, status: string) {
    return this.prisma.techInstall.update({
      where: { id: techId },
      data: { status: status as any },
    });
  }
}
