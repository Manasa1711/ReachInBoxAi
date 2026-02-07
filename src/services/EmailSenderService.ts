import nodemailer from 'nodemailer';
import { Email, EmailStatus } from '../entities/Email';
import { AppDataSource } from '../utils/database';

export class EmailSenderService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.initializeTransporter();
  }

  private async initializeTransporter() {
    try {
      // Create test account for development
      const testAccount = await nodemailer.createTestAccount();
      
      this.transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      console.log('Ethereal Email Test Account Created:');
      console.log('  - User:', testAccount.user);
      console.log('  - Pass:', testAccount.pass);
      console.log('  - SMTP:', testAccount.smtp.host, testAccount.smtp.port);
    } catch (error) {
      console.warn('Failed to create Ethereal test account, using fallback configuration:', error.message);
      
      // Fallback configuration for when Ethereal API is unavailable
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.ETHEREAL_EMAIL_USER || 'test@ethereal.email',
          pass: process.env.ETHEREAL_EMAIL_PASS || 'testpassword',
        },
      });
    }
  }

  async sendEmail(email: Email): Promise<boolean> {
    try {
      if (!this.transporter) {
        await this.initializeTransporter();
      }

      const info = await this.transporter.sendMail({
        from: email.from || process.env.ETHEREAL_USER,
        to: email.to,
        subject: email.subject,
        text: email.body,
        html: email.body.replace(/\n/g, '<br>'),
      });

      console.log('Email sent successfully:', info.messageId);
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));

      // Update email status
      email.status = EmailStatus.SENT;
      email.sentAt = new Date();
      await AppDataSource.getRepository(Email).save(email);

      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      
      // Update email status with error
      email.status = EmailStatus.FAILED;
      email.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await AppDataSource.getRepository(Email).save(email);

      return false;
    }
  }
}
