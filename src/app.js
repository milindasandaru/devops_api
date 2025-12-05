import express from 'express';
import logger from '#config/logger.js';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import securityMiddleware from '#middleware/security.middleware.js';

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } })
);

app.use(securityMiddleware);

app.get('/', (req, res) => {
  logger.info('Root endpoint accessed!');
  res.status(200).send('Hello, DevOps API is running!');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Routes
app.use('/api/auth', (await import('#routes/auth.routes.js')).default);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

export default app;
