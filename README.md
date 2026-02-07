# ReachInbox Email Scheduler

A production-grade email scheduler service with dashboard that demonstrates reliable scheduling and sending of emails at scale.

## Features

### Core Scheduler Behavior
- ✅ Accept email scheduling requests via API
- ✅ Store emails in PostgreSQL database
- ✅ Schedule using BullMQ delayed jobs (no cron jobs)
- ✅ Send emails via Ethereal Email (SMTP)
- ✅ Persist state across server restarts
- ✅ Prevent duplicate email sending

### Throughput, Rate Limiting & Concurrency
- ✅ **Configurable worker concurrency** (default: 5)
- ✅ **Minimum delay between emails** (default: 2000ms)
- ✅ **Hourly rate limiting** (global: 200/hour, per-sender: 50/hour)
- ✅ **Redis-backed rate limiting** for multi-instance safety
- ✅ **Automatic rescheduling** when rate limits are reached
- ✅ **Safe handling of 1000+ concurrent emails**

### Frontend Features
- ✅ Google OAuth login
- ✅ Email scheduling dashboard
- ✅ CSV file upload for bulk emails
- ✅ Real-time email status tracking
- ✅ Responsive design with Tailwind CSS

## Tech Stack

### Backend
- **Language**: TypeScript
- **Framework**: Express.js
- **Queue**: BullMQ with Redis
- **Database**: PostgreSQL with TypeORM
- **SMTP**: Ethereal Email (for testing)
- **Authentication**: Passport.js with Google OAuth

### Frontend
- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL client
- Redis client

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd reachinbox-email-scheduler
npm install
```

### 2. Set Up Infrastructure
```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Wait for services to be ready
docker-compose logs -f
```

### 3. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit with your values
# - Database credentials
# - Redis connection
# - Google OAuth (optional)
# - Rate limiting settings
```

### 4. Database Setup
```bash
# Create database
createdb email_scheduler

# Run migrations (if using TypeORM migrations)
npm run build
npm run migrate
```

### 5. Start Services
```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Start worker
npm run worker

# Terminal 3: Start frontend (in separate directory)
cd frontend
npm run dev
```

## API Endpoints

### Email Management
- `POST /api/emails/schedule` - Schedule single email
- `POST /api/emails/bulk-schedule` - Schedule multiple emails
- `POST /api/emails/parse-csv` - Parse CSV file for emails
- `GET /api/emails` - Get all emails
- `GET /api/emails/scheduled` - Get scheduled emails
- `GET /api/emails/sent` - Get sent emails
- `GET /api/emails/stats` - Get queue statistics
- `GET /api/emails/:id` - Get specific email

### Authentication
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/google/callback` - OAuth callback

## Rate Limiting Configuration

### Environment Variables
```bash
# Global rate limiting
MAX_EMAILS_PER_HOUR=200

# Per-sender rate limiting
MAX_EMAILS_PER_HOUR_PER_SENDER=50

# Delay between emails
DEFAULT_DELAY_BETWEEN_EMAILS=2000
MIN_DELAY_BETWEEN_EMAILS=2000

# Worker concurrency
WORKER_CONCURRENCY=5
```

### Rate Limiting Behavior
1. **Global Limit**: Maximum 200 emails per hour across all senders
2. **Per-Sender Limit**: Maximum 50 emails per hour per sender
3. **Minimum Delay**: 2 seconds between individual email sends
4. **Automatic Rescheduling**: When limits are reached, emails are automatically rescheduled to the next available hour window
5. **Multi-Instance Safe**: Redis-backed counters work across multiple worker instances

## Bulk Email Scheduling

### CSV Upload Format
```
email1@example.com
email2@example.com
email3@example.com
```

### API Request
```json
{
  "emails": ["email1@example.com", "email2@example.com"],
  "subject": "Your Subject",
  "body": "Your email content",
  "startTime": "2024-01-01T10:00:00Z",
  "delayBetweenEmails": 2000,
  "hourlyLimit": 50
}
```

## Frontend Usage

### 1. Google Login
- Click "Login with Google"
- Authorize the application
- Redirect to dashboard

### 2. Schedule Emails
- **Single Email**: Use the compose form
- **Bulk Emails**: Upload CSV file with email addresses
- Set scheduling parameters:
  - Start time
  - Delay between emails
  - Hourly limit

### 3. Monitor Progress
- **Scheduled Tab**: View pending emails
- **Sent Tab**: View delivered emails
- Real-time updates every 30 seconds

## Development

### Project Structure
```
src/
├── controllers/     # API route handlers
├── services/        # Business logic
├── entities/        # Database models
├── utils/          # Utilities (CSV parser, Redis, DB)
├── routes/          # Express routes
├── middleware/      # Express middleware
└── types/          # TypeScript types

frontend/
├── src/
│   ├── components/    # React components
│   ├── app/         # Next.js app router
│   ├── types/        # Frontend types
│   └── utils/        # Frontend utilities
```

### Running Tests
```bash
# Backend tests
npm test

# Frontend tests
cd frontend && npm test
```

## Production Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production database
3. Set up Redis cluster
4. Configure Google OAuth
5. Set proper rate limits

### Docker Deployment
```bash
# Build production image
docker build -t reachinbox-scheduler .

# Run with production settings
docker-compose -f docker-compose.prod.yml up -d
```

## Monitoring & Logging

### Application Logs
- Worker processes log all email operations
- Rate limiting decisions are logged
- Failed emails include error details

### Queue Monitoring
```bash
# Check queue stats
curl http://localhost:3001/api/emails/stats
```

### Database Queries
- Enable query logging in development
- Monitor slow queries in production

## Security Considerations

1. **Input Validation**: All API inputs validated
2. **Rate Limiting**: Prevents abuse
3. **CORS**: Configured for frontend domain
4. **Helmet**: Security headers set
5. **Session Management**: Secure session storage

## Troubleshooting

### Common Issues

1. **Redis Connection Failed**
   - Check Redis is running: `docker-compose ps`
   - Verify connection settings in `.env`

2. **Database Connection Failed**
   - Verify PostgreSQL is running
   - Check database credentials
   - Ensure database exists

3. **Emails Not Sending**
   - Check worker logs for errors
   - Verify Ethereal Email credentials
   - Check rate limiting logs

4. **Frontend Connection Issues**
   - Verify `NEXT_PUBLIC_API_URL` in frontend
   - Check CORS settings
   - Ensure backend is running

### Performance Tuning

1. **High Volume (1000+ emails)**
   - Increase `WORKER_CONCURRENCY`
   - Adjust rate limits based on provider
   - Monitor Redis memory usage

2. **Database Optimization**
   - Add indexes on frequently queried fields
   - Consider read replicas for scaling

## License

MIT License - see LICENSE file for details
