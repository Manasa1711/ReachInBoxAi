import { Repository } from 'typeorm';
import { AppDataSource } from '../utils/database';
import { Email, EmailStatus } from '../entities/Email';
import { Queue } from 'bullmq';
import { redis } from '../utils/redis';
import { RateLimitService } from './RateLimitService';
import { ScheduleEmailRequest as IScheduleEmailRequest, BulkScheduleRequest as IBulkScheduleRequest, EmailJobData } from '../types/email';

export interface ScheduleEmailRequest extends IScheduleEmailRequest {}

export interface BulkScheduleRequest extends IBulkScheduleRequest {}

export class EmailService {
  private emailRepository: Repository<Email>;
  private emailQueue: Queue;

  constructor() {
    this.emailRepository = AppDataSource.getRepository(Email);
    this.emailQueue = new Queue('email-queue', {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    });
  }

  async scheduleEmail(data: ScheduleEmailRequest): Promise<Email> {
    const email = this.emailRepository.create({
      ...data,
      status: EmailStatus.SCHEDULED,
      delayBetweenEmails: data.delayBetweenEmails || parseInt(process.env.DEFAULT_DELAY_BETWEEN_EMAILS || '2000'),
      hourlyLimit: data.hourlyLimit || parseInt(process.env.MAX_EMAILS_PER_HOUR_PER_SENDER || '50'),
    });

    const savedEmail = await this.emailRepository.save(email);

    const delay = data.scheduledAt.getTime() - Date.now();
    
    if (delay <= 0) {
      await this.emailQueue.add(
        'send-email',
        { emailId: savedEmail.id } as EmailJobData,
        { delay: 0 }
      );
    } else {
      await this.emailQueue.add(
        'send-email',
        { emailId: savedEmail.id } as EmailJobData,
        { delay }
      );
    }

    savedEmail.jobId = `send-email-${savedEmail.id}`;
    await this.emailRepository.save(savedEmail);

    return savedEmail;
  }

  async scheduleBulkEmails(data: BulkScheduleRequest): Promise<Email[]> {
    const emails: Email[] = [];
    const defaultDelay = data.delayBetweenEmails || parseInt(process.env.DEFAULT_DELAY_BETWEEN_EMAILS || '2000');
    const hourlyLimit = data.hourlyLimit || parseInt(process.env.MAX_EMAILS_PER_HOUR_PER_SENDER || '50');

    for (let i = 0; i < data.emails.length; i++) {
      const scheduledTime = new Date(data.startTime.getTime() + (i * defaultDelay));
      
      const email = this.emailRepository.create({
        to: data.emails[i],
        subject: data.subject,
        body: data.body,
        from: data.from,
        scheduledAt: scheduledTime,
        status: EmailStatus.SCHEDULED,
        delayBetweenEmails: defaultDelay,
        hourlyLimit: hourlyLimit,
        userId: data.userId,
      });

      const savedEmail = await this.emailRepository.save(email);
      emails.push(savedEmail);

      const delay = scheduledTime.getTime() - Date.now();
      
      if (delay <= 0) {
        await this.emailQueue.add(
          'send-email',
          { emailId: savedEmail.id } as EmailJobData,
          { delay: 0 }
        );
      } else {
        await this.emailQueue.add(
          'send-email',
          { emailId: savedEmail.id } as EmailJobData,
          { delay }
        );
      }

      savedEmail.jobId = `send-email-${savedEmail.id}`;
      await this.emailRepository.save(savedEmail);
    }

    return emails;
  }

  async processEmailWithRateLimit(emailId: string): Promise<{ success: boolean; scheduledTime?: Date }> {
    const email = await this.emailRepository.findOne({ where: { id: emailId } });
    
    if (!email) {
      return { success: false };
    }

    const rateLimitCheck = await RateLimitService.checkRateLimit(email.from, email.hourlyLimit);
    
    if (!rateLimitCheck.allowed) {
      const nextAvailableTime = await RateLimitService.getNextAvailableTime(email.from, email.hourlyLimit);
      
      await this.emailQueue.add(
        'send-email',
        { emailId, attemptNumber: 1 } as EmailJobData,
        { 
          delay: nextAvailableTime.getTime() - Date.now(),
          jobId: `retry-${emailId}-${Date.now()}`
        }
      );

      return { success: false, scheduledTime: nextAvailableTime };
    }

    await this.emailQueue.add(
      'send-email',
      { emailId } as EmailJobData,
      { 
        delay: email.delayBetweenEmails || parseInt(process.env.DEFAULT_DELAY_BETWEEN_EMAILS || '2000'),
        jobId: `send-${emailId}-${Date.now()}`
      }
    );

    return { success: true };
  }

  async getAllEmails(): Promise<Email[]> {
    return this.emailRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['user'],
    });
  }

  async getEmailsByUser(userId: string): Promise<Email[]> {
    return this.emailRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getEmailById(id: string): Promise<Email | null> {
    return this.emailRepository.findOne({ 
      where: { id },
      relations: ['user'],
    });
  }

  async updateEmailStatus(id: string, status: EmailStatus, errorMessage?: string): Promise<void> {
    await this.emailRepository.update(id, {
      status,
      sentAt: status === EmailStatus.SENT ? new Date() : undefined,
      errorMessage,
    });
  }

  async getScheduledEmails(userId?: string): Promise<Email[]> {
    const where = userId ? { userId, status: EmailStatus.SCHEDULED } : { status: EmailStatus.SCHEDULED };
    return this.emailRepository.find({
      where,
      order: { scheduledAt: 'ASC' },
    });
  }

  async getSentEmails(userId?: string): Promise<Email[]> {
    const where = userId ? { userId, status: EmailStatus.SENT } : { status: EmailStatus.SENT };
    return this.emailRepository.find({
      where,
      order: { sentAt: 'DESC' },
    });
  }

  async getQueueStats(): Promise<any> {
    const waiting = await this.emailQueue.getWaiting();
    const active = await this.emailQueue.getActive();
    const completed = await this.emailQueue.getCompleted();
    const failed = await this.emailQueue.getFailed();

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
    };
  }
}
