import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ServerService } from '../server/server.service';
import { TechInstallService } from '../tech-install/tech-install.service';
import { Client } from 'ssh2';

@Processor('jobs')
export class JobsProcessor extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private serverService: ServerService,
    @Inject(forwardRef(() => TechInstallService))
    private techInstallService: TechInstallService,
  ) {
    super();
  }

  async process(job: Job) {
    const { jobId, serverId, userId, command, type, tech, repoUrl, techInstallId } = job.data;

    await this.prisma.job.update({
      where: { id: jobId },
      data: { status: 'RUNNING' },
    });

    try {
      const server = await this.serverService.getCredentials(userId, serverId);
      let output: string = '';

      if (type === 'COMMAND') {
        output = await this.executeSSH(server, command);
      } else if (type === 'INSTALL') {
        const installScript = this.getInstallScript(tech);
        output = await this.executeSSH(server, installScript);
        if (techInstallId) {
          await this.techInstallService.updateStatus(techInstallId, 'INSTALLED');
        }
      } else if (type === 'GIT_DEPLOY') {
        const deployScript = `
          cd /opt/myapp &&
          git clone ${repoUrl} &&
          npm install &&
          pm2 restart myapp
        `;
        output = await this.executeSSH(server, deployScript);
      }

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'SUCCESS',
          output,
          finished_at: new Date(),
        },
      });

      return output;
    } catch (error) {
      if (type === 'INSTALL' && techInstallId) {
        await this.techInstallService.updateStatus(techInstallId, 'FAILED');
      }

      await this.prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'FAILED',
          output: error.message,
          finished_at: new Date(),
        },
      });

      throw error;
    }
  }

  getInstallScript(tech: string): string {
    const scripts: Record<string, string> = {
      nodejs: `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs`,
      python: `sudo apt-get update && sudo apt-get install -y python3 python3-pip`,
      docker: `curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh`,
    };
    return scripts[tech] || '';
  }

  private executeSSH(server: any, command: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const conn = new Client();
      let output = '';

      conn.connect({
        host: server.host,
        port: server.port,
        username: server.username,
        password: server.password ?? undefined,
        privateKey: server.privateKey ?? undefined,
      });

      conn.on('ready', () => {
        conn.exec(command, (err, stream) => {
          if (err) {
            conn.end();
            return reject(err);
          }

          stream.on('data', (data: Buffer) => {
            output += data.toString();
          });

          stream.stderr.on('data', (data: Buffer) => {
            output += data.toString();
          });

          stream.on('close', () => {
            conn.end();
            resolve(output);
          });
        });
      });

      conn.on('error', (err) => {
        reject(err);
      });
    });
  }
}