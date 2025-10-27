import { checkHealth, HealthStatus } from '../../src/shared/health';

describe('Health Check', () => {
  it('should return a healthy status', () => {
    const result: HealthStatus = checkHealth();
    
    expect(result.status).toBe('healthy');
    expect(result.timestamp).toBeInstanceOf(Date);
  });

  it('should return a current timestamp', () => {
    const before = new Date();
    const result = checkHealth();
    const after = new Date();

    expect(result.timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(result.timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
  });
});