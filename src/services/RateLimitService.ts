import { redis } from '../utils/redis';

export class RateLimitService {
  private static readonly HOURLY_LIMIT_KEY_PREFIX = 'email_hourly_limit';
  private static readonly GLOBAL_LIMIT_KEY = 'email_global_hourly_limit';

  static async checkRateLimit(
    sender?: string,
    limit?: number
  ): Promise<{ allowed: boolean; currentCount: number; resetTime: Date }> {
    const now = new Date();
    const currentHour = Math.floor(now.getTime() / (1000 * 60 * 60));
    
    const globalLimit = parseInt(process.env.MAX_EMAILS_PER_HOUR || '200');
    const perSenderLimit = limit || parseInt(process.env.MAX_EMAILS_PER_HOUR_PER_SENDER || '50');

    const globalKey = `${this.GLOBAL_LIMIT_KEY}:${currentHour}`;
    const senderKey = sender ? `${this.HOURLY_LIMIT_KEY_PREFIX}:${sender}:${currentHour}` : null;

    const pipeline = redis.pipeline();
    pipeline.incr(globalKey);
    pipeline.expire(globalKey, 3600);
    
    if (senderKey) {
      pipeline.incr(senderKey);
      pipeline.expire(senderKey, 3600);
    }

    const results = await pipeline.exec();
    const globalCount = results?.[0]?.[1] as number || 0;
    const senderCount = senderKey ? (results?.[2]?.[1] as number || 0) : 0;

    const allowed = globalCount <= globalLimit && (!sender || senderCount <= perSenderLimit);
    const resetTime = new Date((currentHour + 1) * 1000 * 60 * 60);

    return {
      allowed,
      currentCount: Math.max(globalCount, senderCount),
      resetTime,
    };
  }

  static async getNextAvailableTime(
    sender?: string,
    limit?: number
  ): Promise<Date> {
    const now = new Date();
    const currentHour = Math.floor(now.getTime() / (1000 * 60 * 60));
    
    const globalLimit = parseInt(process.env.MAX_EMAILS_PER_HOUR || '200');
    const perSenderLimit = limit || parseInt(process.env.MAX_EMAILS_PER_HOUR_PER_SENDER || '50');

    const globalKey = `${this.GLOBAL_LIMIT_KEY}:${currentHour}`;
    const senderKey = sender ? `${this.HOURLY_LIMIT_KEY_PREFIX}:${sender}:${currentHour}` : null;

    const [globalCount, senderCount] = await Promise.all([
      redis.get(globalKey).then(count => parseInt(count || '0')),
      senderKey ? redis.get(senderKey).then(count => parseInt(count || '0')) : Promise.resolve(0),
    ]);

    if (globalCount < globalLimit && (!sender || senderCount < perSenderLimit)) {
      return now;
    }

    return new Date((currentHour + 1) * 1000 * 60 * 60);
  }

  static async incrementEmailCount(sender?: string): Promise<void> {
    const currentHour = Math.floor(Date.now() / (1000 * 60 * 60));
    
    const globalKey = `${this.GLOBAL_LIMIT_KEY}:${currentHour}`;
    const senderKey = sender ? `${this.HOURLY_LIMIT_KEY_PREFIX}:${sender}:${currentHour}` : null;

    const pipeline = redis.pipeline();
    pipeline.incr(globalKey);
    pipeline.expire(globalKey, 3600);
    
    if (senderKey) {
      pipeline.incr(senderKey);
      pipeline.expire(senderKey, 3600);
    }

    await pipeline.exec();
  }
}
