import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServerDto } from '../dtos/create-server.dto';
import { UpdateServerDto } from '../dtos/update-server.dto';
import * as crypto from 'crypto';
import { SSHService } from 'src/ssh/ssh.service';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;
const IV_LENGTH = 16;

// AES-256 encrypt
function encrypt(text: string): string {
  const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY),
    iv,
  );
  const encrypted = Buffer.concat([cipher.update(text), cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

// AES-256 decrypt
function decrypt(text: string): string {
  const [ivHex, encryptedHex] = text.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const encrypted = Buffer.from(encryptedHex, 'hex');
  const decipher = crypto.createDecipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY),
    iv,
  );
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString();
}

@Injectable()
export class ServerService {
  constructor(private prisma: PrismaService , private sshService: SSHService) {}

  // CREATE
  async create(userId: string, dto: CreateServerDto) {
    return this.prisma.server.create({
      data: {
        user_id: userId,
        hostname: dto.hostname,
        ssh_port: dto.ssh_port ?? 22,
        ssh_username: dto.ssh_username,
        // encrypt before saving
        ssh_password: dto.ssh_password ? encrypt(dto.ssh_password) : null,
        ssh_key: dto.ssh_key ? encrypt(dto.ssh_key) : null,
        description: dto.description,
      },
    });
  }

  // GET ALL (only servers belonging to this user)
  async findAll(userId: string) {
    return this.prisma.server.findMany({
      where: { user_id: userId },
      select: {
        id: true,
        hostname: true,
        ssh_port: true,
        ssh_username: true,
        description: true,
        status: true,
        created_at: true,
        ssh_password: false,
        ssh_key: false,
      },
    });
  }

  // GET ONE
  async findOne(userId: string, serverId: string) {
    const server = await this.prisma.server.findFirst({
      where: { id: serverId, user_id: userId },
    });
    if (!server) throw new NotFoundException('Server not found');
    return server;
  }

  // UPDATE
  async update(userId: string, serverId: string, dto: UpdateServerDto) {
    await this.findOne(userId, serverId); // check it exists and belongs to user

    return this.prisma.server.update({
      where: { id: serverId },
      data: {
        ...dto,
        ssh_password: dto.ssh_password ? encrypt(dto.ssh_password) : undefined,
        ssh_key: dto.ssh_key ? encrypt(dto.ssh_key) : undefined,
      },
    });
  }

  // DELETE
  async remove(userId: string, serverId: string) {
    await this.findOne(userId, serverId); 

    return this.prisma.server.delete({
      where: { id: serverId },
    });
  }

  // GET WITH DECRYPTED CREDENTIALS (only used internally for SSH connection)
  async getCredentials(userId: string, serverId: string) {
    const server = await this.findOne(userId, serverId);
    return {
      host: server.hostname,
      port: server.ssh_port,
      username: server.ssh_username,
      password: server.ssh_password ? decrypt(server.ssh_password) : undefined,
      privateKey: server.ssh_key ? decrypt(server.ssh_key) : undefined,
    };
  }

  async testConnection(userId: string, serverId: string) {
    const credentials = await this.getCredentials(userId, serverId);

    const result = await this.sshService.executeCommand(
      credentials,
      'uptime',
    );

    return {
      success: true,
      output: result,
    };
  }

  async runCommand(
    userId: string,
    serverId: string,
    command: string,
  ) {
    const credentials = await this.getCredentials(userId, serverId);

    const output = await this.sshService.executeCommand(
      credentials,
      command,
    );

    return {
      success: true,
      command,
      output,
    };
  }
}