import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { EmailService, ScheduleEmailRequest, BulkScheduleRequest } from '../services/EmailService';
import { CSVParser } from '../utils/csvParser';
import { User } from '../entities/User';

export class EmailController {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  static validateScheduleEmail = [
    body('to').isEmail().withMessage('Valid email address is required'),
    body('subject').notEmpty().withMessage('Subject is required'),
    body('body').notEmpty().withMessage('Body is required'),
    body('scheduledAt').isISO8601().withMessage('Valid scheduled date is required'),
  ];

  static validateBulkScheduleEmail = [
    body('emails').isArray().withMessage('Emails array is required'),
    body('subject').notEmpty().withMessage('Subject is required'),
    body('body').notEmpty().withMessage('Body is required'),
    body('startTime').isISO8601().withMessage('Valid start time is required'),
    body('delayBetweenEmails').isInt({ min: 1000 }).withMessage('Delay must be at least 1000ms'),
    body('hourlyLimit').isInt({ min: 1 }).withMessage('Hourly limit must be at least 1'),
  ];

  async scheduleEmail(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { to, subject, body, from, scheduledAt } = req.body;
      const scheduledDate = new Date(scheduledAt);

      if (scheduledDate.getTime() <= Date.now()) {
        res.status(400).json({ error: 'Scheduled time must be in future' });
        return;
      }

      if (process.env.NODE_ENV === 'development') {
        // Mock response for development mode
        res.status(201).json({
          success: true,
          message: 'Email scheduled (mocked in development)',
          data: {
            id: 'dev-mock-id-' + Date.now(),
            status: 'scheduled',
            to,
            subject,
            body,
            from,
            scheduledAt: scheduledDate,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        });
        return;
      }

      const email = await this.emailService.scheduleEmail({
        to,
        subject,
        body,
        from,
        scheduledAt: scheduledDate,
        userId: (req.user as User)?.id,
      });

      res.status(201).json({
        success: true,
        data: email,
      });
    } catch (error) {
      console.error('Error scheduling email:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async scheduleBulkEmails(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.status(503).json({ error: 'Database operations not available in development mode' });
        return;
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { emails, subject, body, from, startTime, delayBetweenEmails, hourlyLimit } = req.body;
      const startDate = new Date(startTime);

      if (startDate.getTime() <= Date.now()) {
        res.status(400).json({ error: 'Start time must be in future' });
        return;
      }

      const scheduledEmails = await this.emailService.scheduleBulkEmails({
        emails,
        subject,
        body,
        from,
        startTime: startDate,
        delayBetweenEmails,
        hourlyLimit,
        userId: (req.user as User)?.id || 'anonymous',
      });

      res.status(201).json({
        success: true,
        data: {
          scheduledCount: scheduledEmails.length,
          emails: scheduledEmails,
        },
      });
    } catch (error) {
      console.error('Error scheduling bulk emails:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async parseCSV(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const content = (req.file as any).buffer.toString('utf-8');
      const stats = CSVParser.getEmailStats(content);
      const validEmails = CSVParser.getValidEmails(content);

      res.json({
        success: true,
        data: {
          stats,
          emails: validEmails,
        },
      });
    } catch (error) {
      console.error('Error parsing CSV:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to parse CSV file',
      });
    }
  }

  async getAllEmails(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.json({ success: true, data: [] });
        return;
      }

      const userId = (req.user as User)?.id;
      const emails = userId 
        ? await this.emailService.getEmailsByUser(userId)
        : await this.emailService.getAllEmails();
      
      res.json({
        success: true,
        data: emails,
      });
    } catch (error) {
      console.error('Error fetching emails:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async getScheduledEmails(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.json({ success: true, data: [] });
        return;
      }

      const userId = (req.user as User)?.id;
      const emails = await this.emailService.getScheduledEmails(userId);
      
      res.json({
        success: true,
        data: emails,
      });
    } catch (error) {
      console.error('Error fetching scheduled emails:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async getSentEmails(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.json({ success: true, data: [] });
        return;
      }

      const userId = (req.user as User)?.id;
      const emails = await this.emailService.getSentEmails(userId);
      
      res.json({
        success: true,
        data: emails,
      });
    } catch (error) {
      console.error('Error fetching sent emails:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async getQueueStats(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.json({
          success: true,
          data: {
            waiting: 0,
            active: 0,
            completed: 0,
            failed: 0,
            delayed: 0,
          },
        });
        return;
      }

      const stats = await this.emailService.getQueueStats();
      
      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error fetching queue stats:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }

  async getEmailById(req: Request, res: Response): Promise<void> {
    try {
      if (process.env.NODE_ENV === 'development') {
        res.status(404).json({ success: false, error: 'Email not found' });
        return;
      }

      const { id } = req.params;
      const email = await this.emailService.getEmailById(id);

      if (!email) {
        res.status(404).json({
          success: false,
          error: 'Email not found',
        });
        return;
      }

      res.json({
        success: true,
        data: email,
      });
    } catch (error) {
      console.error('Error fetching email:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  }
}
