import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { AppDataSource } from './utils/database';
import emailRoutes from './routes/emailRoutes';
import { swaggerUi, specs } from './config/swagger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/emails', emailRoutes);

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Server is healthy
 *         content:
 *           text/plain:
 *             schema:
 *               type: string
 *               example: OK
 */
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

/**
 * @swagger
 * /docs:
 *   get:
 *     summary: API documentation
 *     tags: [Documentation]
 *     responses:
 *       200:
 *         description: Swagger UI documentation
 *         content:
 *           text/html:
 *             schema:
 *               type: string
 */
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

const startServer = async () => {
  try {
    // Only initialize database if not in development mode
    if (process.env.NODE_ENV !== 'development') {
      await AppDataSource.initialize();
      console.log('Database connected successfully');
    } else {
      console.log('Running in development mode - database connections skipped');
    }

    // Start server only once
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`API docs: http://localhost:${PORT}/docs`);
      console.log(`API endpoints: http://localhost:${PORT}/api/emails`);
      console.log(`Mode: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  if (process.env.NODE_ENV !== 'development') {
    await AppDataSource.destroy();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down server...');
  if (process.env.NODE_ENV !== 'development') {
    await AppDataSource.destroy();
  }
  process.exit(0);
});

startServer();
