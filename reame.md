1. Project Overview

This project is a production-grade email scheduling system built as part of the ReachInbox hiring assignment.

The system allows users to:

Schedule emails for a future time

Process emails asynchronously using a background worker

Persist jobs across server restarts

Track scheduled and sent emails through a dashboard

The architecture mirrors how real-world email platforms operate using queues, workers, and persistent storage.

2. Problem Statement

ReachInbox required a system that:

Accepts email scheduling requests via APIs

Schedules emails at a specific time (no cron jobs)

Uses Redis + BullMQ for job scheduling

Persists jobs so they survive restarts

Sends emails using SMTP (Ethereal for testing)

Provides a frontend dashboard to view scheduled and sent emails

This project fulfills all the above requirements.

3. Features Implemented
Backend

Single and bulk email scheduling

Delayed job scheduling using BullMQ

Redis-backed job queue

Separate worker process for email delivery

PostgreSQL persistence

Rate limiting and delay between sends

Automatic retries and error handling

Swagger (OpenAPI) documentation

Frontend

Next.js dashboard

Compose and schedule emails

View scheduled emails

View sent emails

Simple UI focused on functionality

Email Delivery

Emails are sent using Ethereal Email

Preview URLs verify delivery without sending real emails

4. Tech Stack
Backend

Node.js

TypeScript

Express.js

BullMQ

Redis

PostgreSQL

TypeORM

Nodemailer (Ethereal SMTP)

Frontend

Next.js (App Router)

TypeScript

Tailwind CSS

Infrastructure

Docker

Docker Compose

5. Architecture Overview

The system follows a queue-based architecture:

API Server

Validates requests

Stores email metadata in PostgreSQL

Pushes delayed jobs to BullMQ

Redis + BullMQ

Manages delayed scheduling

Ensures job persistence

Worker Process

Consumes jobs from the queue

Sends emails via SMTP

Updates email status in the database

This separation ensures scalability, reliability, and fault tolerance.

6. How to Run the Project
Start Redis & PostgreSQL
docker-compose up -d

Backend Setup
npm install
npm run dev


Start the worker in a separate terminal:

npm run worker


Backend URLs:

Health Check: http://localhost:3001/health

Swagger API Docs: http://localhost:3001/docs

Email APIs: http://localhost:3001/api/emails

Frontend Setup
cd frontend
npm install
npm run dev


Frontend URL:

Dashboard: http://localhost:3000

7. Email Testing (Ethereal)

Emails are sent via Ethereal Email (test SMTP)

Worker logs generate a preview URL

Preview URLs confirm email content and delivery time

8. Example API Request
{
  "to": "test@example.com",
  "subject": "ReachInbox Demo Email",
  "body": "This email demonstrates delayed scheduling",
  "scheduledAt": "2026-02-06T13:05:00.000Z"
}


This request schedules an email using a delayed BullMQ job and stores metadata in PostgreSQL.

9. Demo Video

Demo Video Link:
PASTE YOUR VIDEO LINK HERE

The demo video shows:

Backend health check

Swagger API usage

Email scheduling

Worker job execution

Ethereal email preview

Frontend dashboard usage

10. Design Notes

No cron jobs are used

Scheduling relies entirely on BullMQ delayed jobs

Emails are not duplicated on restarts

Mock authentication is used for simplicity

Architecture prioritizes reliability and clarity

11. Assignment Completion Status

Backend Scheduler: Completed

Redis + BullMQ Integration: Completed

Persistence Across Restarts: Completed

Rate Limiting & Delays: Completed

Worker Architecture: Completed

Frontend Dashboard: Completed

Demo Video: Completed

12. Conclusion

This project demonstrates a reliable and scalable email scheduling system aligned with real-world backend architecture and fulfills all ReachInbox assignment requirements.

