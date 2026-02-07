# Deployment Guide

## Development Mode

### Start API Server Only
```bash
npm run dev
```

### Start Worker Only
```bash
npm run worker
```

### Start Both Server and Worker (Development)
```bash
npm run dev:all
```

## Production Mode

### Start API Server
```bash
npm run start
```

### Start Worker
```bash
npm run start:worker
```

### Build for Production
```bash
npm run build
```

## Architecture

- **API Server**: Handles HTTP requests, schedules emails via BullMQ
- **Worker Process**: Processes BullMQ jobs, sends emails via SMTP
- **Redis**: Shared job queue and rate limiting storage
- **PostgreSQL**: Email persistence and status tracking

## Process Separation

The API server and worker run as separate processes for:

1. **Scalability**: Can run multiple worker instances
2. **Reliability**: Worker failure doesn't affect API
3. **Resource Management**: Separate CPU/memory allocation
4. **Production Best Practices**: Proper process isolation

## Environment Variables

Required for production:
- `NODE_ENV=production`
- `DATABASE_URL` or individual DB settings
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `ETHEREAL_EMAIL_USER`, `ETHEREAL_EMAIL_PASS`

## Monitoring

- API Health: `GET /health`
- API Documentation: `GET /docs`
- Worker logs: Console output with job processing details
