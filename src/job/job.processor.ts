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
    const { jobId, serverId, userId, command } = job.data;

    
    await this.prisma.job.update({
      where: { id: jobId },
      data: { status: 'RUNNING' },
    });

    try {
      const server = await this.serverService.getCredentials(userId, serverId);

      
      const output = await this.executeSSH(server, command);

      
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