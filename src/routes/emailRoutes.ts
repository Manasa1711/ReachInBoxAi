import { Router, Request, Response } from 'express';
import multer from 'multer';
import { EmailController } from '../controllers/EmailController';

/**
 * @swagger
 * components:
 *   schemas:
 *     Email:
 *       type: object
 *       required:
 *         - to
 *         - subject
 *         - body
 *         - scheduledAt
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the email
 *         to:
 *           type: string
 *           description: The recipient email address
 *         subject:
 *           type: string
 *           description: The email subject
 *         body:
 *           type: string
 *           description: The email body content
 *         from:
 *           type: string
 *           description: The sender email address
 *         scheduledAt:
 *           type: string
 *           format: date-time
 *           description: When the email should be sent
 *         status:
 *           type: string
 *           enum: [pending, scheduled, sent, failed]
 *           description: The current status of the email
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the email was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the email was last updated
 *     ScheduleEmailRequest:
 *       type: object
 *       required:
 *         - to
 *         - subject
 *         - body
 *         - scheduledAt
 *       properties:
 *         to:
 *           type: string
 *           format: email
 *           description: The recipient email address
 *         subject:
 *           type: string
 *           description: The email subject
 *         body:
 *           type: string
 *           description: The email body content
 *         from:
 *           type: string
 *           description: The sender email address
 *         scheduledAt:
 *           type: string
 *           format: date-time
 *           description: When the email should be sent
 *     BulkScheduleRequest:
 *       type: object
 *       required:
 *         - emails
 *         - subject
 *         - body
 *         - startTime
 *         - delayBetweenEmails
 *         - hourlyLimit
 *       properties:
 *         emails:
 *           type: array
 *           items:
 *             type: string
 *             format: email
 *           description: Array of recipient email addresses
 *         subject:
 *           type: string
 *           description: The email subject
 *         body:
 *           type: string
 *           description: The email body content
 *         from:
 *           type: string
 *           description: The sender email address
 *         startTime:
 *           type: string
 *           format: date-time
 *           description: When to start sending emails
 *         delayBetweenEmails:
 *           type: number
 *           description: Delay between emails in milliseconds
 *         hourlyLimit:
 *           type: number
 *           description: Maximum emails per hour
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Whether the operation was successful
 *         data:
 *           type: object
 *           description: The response data
 *         error:
 *           type: string
 *           description: Error message if operation failed
 */

const router = Router();
const emailController = new EmailController();

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

/**
 * @swagger
 * /api/emails/schedule:
 *   post:
 *     summary: Schedule a single email
 *     tags: [Emails]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ScheduleEmailRequest'
 *     responses:
 *       201:
 *         description: Email scheduled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post(
  '/schedule',
  EmailController.validateScheduleEmail,
  (req: Request, res: Response) => emailController.scheduleEmail(req, res)
);

/**
 * @swagger
 * /api/emails/bulk-schedule:
 *   post:
 *     summary: Schedule multiple emails
 *     tags: [Emails]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkScheduleRequest'
 *     responses:
 *       201:
 *         description: Emails scheduled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.post(
  '/bulk-schedule',
  EmailController.validateBulkScheduleEmail,
  (req: Request, res: Response) => emailController.scheduleBulkEmails(req, res)
);

/**
 * @swagger
 * /api/emails/parse-csv:
 *   post:
 *     summary: Parse CSV file for email addresses
 *     tags: [Emails]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV file containing email addresses
 *     responses:
 *       200:
 *         description: CSV parsed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: No file uploaded
 *       500:
 *         description: Failed to parse CSV
 */
router.post(
  '/parse-csv',
  upload.single('file'),
  (req: Request, res: Response) => emailController.parseCSV(req, res)
);

/**
 * @swagger
 * /api/emails:
 *   get:
 *     summary: Get all emails
 *     tags: [Emails]
 *     responses:
 *       200:
 *         description: List of emails
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 */
router.get('/', (req: Request, res: Response) => emailController.getAllEmails(req, res));

/**
 * @swagger
 * /api/emails/scheduled:
 *   get:
 *     summary: Get scheduled emails
 *     tags: [Emails]
 *     responses:
 *       200:
 *         description: List of scheduled emails
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 */
router.get('/scheduled', (req: Request, res: Response) => emailController.getScheduledEmails(req, res));

/**
 * @swagger
 * /api/emails/sent:
 *   get:
 *     summary: Get sent emails
 *     tags: [Emails]
 *     responses:
 *       200:
 *         description: List of sent emails
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 */
router.get('/sent', (req: Request, res: Response) => emailController.getSentEmails(req, res));

/**
 * @swagger
 * /api/emails/stats:
 *   get:
 *     summary: Get queue statistics
 *     tags: [Emails]
 *     responses:
 *       200:
 *         description: Queue statistics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       500:
 *         description: Internal server error
 */
router.get('/stats', (req: Request, res: Response) => emailController.getQueueStats(req, res));

/**
 * @swagger
 * /api/emails/{id}:
 *   get:
 *     summary: Get email by ID
 *     tags: [Emails]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Email ID
 *     responses:
 *       200:
 *         description: Email details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Email not found
 *       500:
 *         description: Internal server error
 */
router.get('/:id', (req: Request, res: Response) => emailController.getEmailById(req, res));

export default router;
