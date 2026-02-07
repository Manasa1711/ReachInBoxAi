export interface ScheduleEmailRequest {
  to: string;
  subject: string;
  body: string;
  from?: string;
  scheduledAt: Date;
  delayBetweenEmails?: number;
  hourlyLimit?: number;
  userId?: string;
}

export interface BulkScheduleRequest {
  emails: string[];
  subject: string;
  body: string;
  from?: string;
  startTime: Date;
  delayBetweenEmails: number;
  hourlyLimit: number;
  userId: string;
}

export interface EmailJobData {
  emailId: string;
  attemptNumber?: number;
}
