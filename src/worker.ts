import 'reflect-metadata';
import { Worker, Job } from 'bullmq';
import { AppDataSource } from './utils/database';
import { Email } from './entities/Email';
import { EmailSenderService } from './services/EmailSenderService';
import { EmailService } from './services/EmailService';
import { RateLimitService } from './services/RateLimitService';
import { redis } from './utils/redis';
import { EmailJobData } from './types/email';

const emailSenderService = new EmailSenderService();
const emailService = new EmailService();

const WORKER_CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5');
const MIN_DELAY_BETWEEN_EMAILS = parseInt(process.env.MIN_DELAY_BETWEEN_EMAILS || '2000');

const emailWorker = new Worker(
  'email-queue',
  async (job: Job<EmailJobData>) => {
    const { emailId, attemptNumber = 0 } = job.data;
    console.log(`Processing email job: ${job.id}, emailId: ${emailId}, attempt: ${attemptNumber}`);

    try {
      const rateLimitCheck = await RateLimitService.checkRateLimit();
      
      if (!rateLimitCheck.allowed) {
        const nextAvailableTime = await RateLimitService.getNextAvailableTime();
        const delay = nextAvailableTime.getTime() - Date.now();
        
        console.log(`Rate limit reached. Rescheduling job ${job.id} to ${nextAvailableTime}`);
        
        if (attemptNumber >= 3) {
          throw new Error(`Rate limit exceeded after 3 attempts. Next available time: ${nextAvailableTime}`);
        }

        await job.moveToDelayed(Date.now() + delay, `${job.id}-retry-${attemptNumber + 1}`);
        return;
      }

      // Fetch the email from database
      const email = await AppDataSource.getRepository(Email).findOne({ where: { id: emailId } });
      
      if (!email) {
        throw new Error(`Email with ID ${emailId} not found`);
      }

      const result = await emailSenderService.sendEmail(email);
      
      if (result) {
        await RateLimitService.incrementEmailCount();
        console.log(`Email ${emailId} sent successfully`);
        
        if (MIN_DELAY_BETWEEN_EMAILS > 0) {
          await new Promise(resolve => setTimeout(resolve, MIN_DELAY_BETWEEN_EMAILS));
        }
      } else {
        console.error(`Failed to send email ${emailId}`);
        throw new Error(`Failed to send email ${emailId}`);
      }
    } catch (error) {
      console.error(`Error processing email job ${job.id}:`, error);
      throw error;
    }
  },
  {
    connection: redis,
    concurrency: WORKER_CONCURRENCY,
    limiter: {
      max: WORKER_CONCURRENCY,
      duration: 1000,
    },
  }
);

emailWorker.on('completed', (job) => {
  console.log(`Email job ${job.id} completed successfully`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Email job ${job?.id} failed:`, err);
});

emailWorker.on('error', (err) => {
  // IMPORTANT: Do NOT shut down server on Redis failure in development
  if (process.env.NODE_ENV === 'development') {
    console.warn('Email worker error in development mode (continuing):', err.message);
  } else {
    console.error('Email worker error:', err);
  }
});

const gracefulShutdown = async () => {
  console.log('Shutting down worker...');
  await emailWorker.close();
  if (process.env.NODE_ENV !== 'development') {
    await AppDataSource.destroy();
  }
  process.exit(0);
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

const startWorker = async () => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      await AppDataSource.initialize();
      console.log('Database connected for worker');
    } else {
      console.log('Worker running in development mode - database connections skipped');
    }
    
    console.log(`Email worker started successfully with concurrency: ${WORKER_CONCURRENCY}`);
    console.log(`Minimum delay between emails: ${MIN_DELAY_BETWEEN_EMAILS}ms`);
  } catch (error) {
    console.error('Failed to start worker:', error);
    if (process.env.NODE_ENV !== 'development') {
      process.exit(1);
    } else {
      console.warn('Worker failed to start in development mode (continuing)');
    }
  }
};

// Only start worker if this file is run directly, not when imported
if (require.main === module) {
  startWorker();
}

export { emailWorker, startWorker };
