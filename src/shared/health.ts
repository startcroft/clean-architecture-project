export interface HealthStatus {
  status: string;
  timestamp: Date;
}

export function checkHealth(): HealthStatus {
  return {
    status: 'healthy',
    timestamp: new Date()
  };
}
