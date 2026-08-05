import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { ServerService } from '../server/server.service';
import { Client } from 'ssh2';

@Processor('jobs')
export class JobsProcessor extends WorkerHost {
  constructor(
    private prisma: PrismaService,
    private serverService: ServerService,
  ) {
    super();
  }

  async process(job: Job) {
    const { jobId, serverId, userId, command, type, tech, repoUrl } = job.data;

    // Update job status to RUNNING
    await this.prisma.job.update({
      where: { id: jobId },
      data: { status: 'RUNNING' },
    });

    try {
      // Get server credentials
      const server = await this.serverService.getCredentials(userId, serverId);

      let output: string = '';

      // Check what TYPE of job this is
      if (type === 'COMMAND') {
        // Run the command directly
        output = await this.executeSSH(server, command);
      } else if (type === 'INSTALL') {
        // Run installation script for the tech
        const installScript = this.getInstallScript(tech);
        output = await this.executeSSH(server, installScript);
      } else if (type === 'GIT_DEPLOY') {
        // Run git deployment commands
        const deployScript = `
          cd /opt/myapp && 
          git clone ${repoUrl} && 
          npm install && 
          pm2 restart myapp
        `;
        output = await this.executeSSH(server, deployScript);
      }

      // Update job to SUCCESS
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
      // Update job to FAILED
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

// Helper method to get installation scripts
getInstallScript(tech: string): string {
  const scripts = {
    nodejs: `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs`,
    python: `sudo apt-get update && sudo apt-get install -y python3 python3-pip`,
    docker: `curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh`,
  };
  return scripts[tech] || '';
}

// Execute SSH command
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