import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConfigFileService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, serverId: string, data: any) {
    // Verify server belongs to user
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.configFile.create({
      data: {
        server_id: serverId,
        file_name: data.file_name,
        remote_path: data.remote_path,
        content: data.content,
      },
    });
  }

  async findAll(userId: string, serverId: string) {
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    return this.prisma.configFile.findMany({
      where: { server_id: serverId },
      orderBy: { updated_at: 'desc' },
    });
  }

  async findOne(userId: string, serverId: string, fileId: string) {
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');

    const file = await this.prisma.configFile.findFirst({
      where: { id: fileId, server_id: serverId },
    });
    if (!file) throw new NotFoundException('Config file not found');

    return file;
  }

  async update(
    userId: string,
    serverId: string,
    fileId: string,
    data: any,
  ) {
    await this.findOne(userId, serverId, fileId);

    return this.prisma.configFile.update({
      where: { id: fileId },
      data: {
        content: data.content,
      },
    });
  }

  async remove(userId: string, serverId: string, fileId: string) {
    await this.findOne(userId, serverId, fileId);

    return this.prisma.configFile.delete({
      where: { id: fileId },
    });
  }
}
