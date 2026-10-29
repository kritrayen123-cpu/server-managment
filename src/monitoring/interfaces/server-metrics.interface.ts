export interface ServerMetrics {
  serverId: string;
  timestamp: string;
  cpu: {
    usage: number;
  };
  memory: {
    total: number;
    used: number;
    usage: number;
  };
  disk: {
    usage: number;
  };
  loadAverage: {
    oneMinute: number;
    fiveMinutes: number;
    fifteenMinutes: number;
  };
}