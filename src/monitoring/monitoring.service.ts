import {
  Injectable,
  BadGatewayException,
} from '@nestjs/common';

import { ServerService } from '../server/server.service';
import { SSHService } from '../ssh/ssh.service';
import { ServerMetrics } from './interfaces/server-metrics.interface';

interface RawMetrics {
  cpuIdle: number;
  cpuTotal: number;
  memoryTotal: number;
  memoryAvailable: number;
  loadOne: number;
  loadFive: number;
  loadFifteen: number;
  diskUsage: number;
}

@Injectable()
export class MonitoringService {
  constructor(
    private readonly serverService: ServerService,
    private readonly sshService: SSHService,
  ) {}

  async getMetrics(
    userId: string,
    serverId: string,
    previousCpu?: { idle: number; total: number },
  ): Promise<{
    metrics: ServerMetrics;
    cpuCounters: { idle: number; total: number };
  }> {
    // Checks ownership and decrypts SSH credentials.
    const credentials = await this.serverService.getCredentials(
      userId,
      serverId,
    );

    // Collect every metric with one SSH command.
    const command = [
      `awk '/^cpu / { idle=$5+$6; total=0; for(i=2;i<=NF;i++) total+=$i; printf "CPU %.0f %.0f\\n", idle, total; exit }' /proc/stat`,
      `awk '/^MemTotal:/ {t=$2} /^MemAvailable:/ {a=$2} END {printf "MEM %d %d\\n", t, a}' /proc/meminfo`,
      `awk '{printf "LOAD %s %s %s\\n", $1, $2, $3}' /proc/loadavg`,
      `df -Pk / | awk 'NR==2 {gsub(/%/, "", $5); print "DISK " $5}'`,
    ].join('; ');

    let output: string;

    try {
      output = await this.sshService.executeCommand(
        credentials,
        command,
      );
    } catch {
      throw new BadGatewayException(
        'Unable to collect metrics from the remote server',
      );
    }

    const raw = this.parseMetrics(output);

    // CPU usage is calculated from two successive readings.
    let cpuUsage = 0;

    if (previousCpu) {
      const totalDifference = raw.cpuTotal - previousCpu.total;
      const idleDifference = raw.cpuIdle - previousCpu.idle;

      if (totalDifference > 0) {
        cpuUsage =
          ((totalDifference - idleDifference) / totalDifference) * 100;
      }
    }

    cpuUsage = Math.max(0, Math.min(100, cpuUsage));

    const memoryUsed = raw.memoryTotal - raw.memoryAvailable;

    const metrics: ServerMetrics = {
      serverId,
      timestamp: new Date().toISOString(),

      cpu: {
        usage: Number(cpuUsage.toFixed(2)),
      },

      memory: {
        total: Math.round(raw.memoryTotal / 1024),
        used: Math.round(memoryUsed / 1024),
        usage:
          raw.memoryTotal > 0
            ? Number(
                ((memoryUsed / raw.memoryTotal) * 100).toFixed(2),
              )
            : 0,
      },

      disk: {
        usage: raw.diskUsage,
      },

      loadAverage: {
        oneMinute: raw.loadOne,
        fiveMinutes: raw.loadFive,
        fifteenMinutes: raw.loadFifteen,
      },
    };

    return {
      metrics,
      cpuCounters: {
        idle: raw.cpuIdle,
        total: raw.cpuTotal,
      },
    };
  }

  private parseMetrics(output: string): RawMetrics {
    const values: Record<string, string[]> = {};

    for (const line of output.split('\n')) {
      const parts = line.trim().split(/\s+/);

      if (parts.length > 1) {
        values[parts[0]] = parts.slice(1);
      }
    }

    const cpu = values['CPU'];
    const memory = values['MEM'];
    const load = values['LOAD'];
    const disk = values['DISK'];

    if (!cpu || !memory || !load || !disk) {
      throw new BadGatewayException(
        'Invalid metrics returned by the remote server',
      );
    }

    const raw: RawMetrics = {
      cpuIdle: Number(cpu[0]),
      cpuTotal: Number(cpu[1]),
      memoryTotal: Number(memory[0]),
      memoryAvailable: Number(memory[1]),
      loadOne: Number(load[0]),
      loadFive: Number(load[1]),
      loadFifteen: Number(load[2]),
      diskUsage: Number(disk[0]),
    };

    if (
      Object.values(raw).some((value) => !Number.isFinite(value)) ||
      raw.cpuTotal < 0 ||
      raw.memoryTotal <= 0 ||
      raw.memoryAvailable < 0 ||
      raw.memoryAvailable > raw.memoryTotal ||
      raw.diskUsage < 0 ||
      raw.diskUsage > 100
    ) {
      throw new BadGatewayException(
        'The remote server returned invalid metric values',
      );
    }

    return raw;
  }
}