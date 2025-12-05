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

// DB health check: perform a lightweight query to ensure DB connectivity.
app.get('/health/db', async (req, res) => {
  try {
    const { getAllUsers } = await import('#services/auth.service.js');
    // Try a small query — if the users table doesn't exist or DB is unreachable
    // this will throw and return a 500 with the error message.
    const users = await getAllUsers();
    return res.status(200).json({ ok: true, usersCount: users.length });
  } catch (error) {
    return res
      .status(500)
      .json({ ok: false, error: error.message || String(error) });
  }
});

// Routes
app.use('/api/auth', (await import('#routes/auth.routes.js')).default);
app.use('/api/users', (await import('#routes/user.routes.js')).default);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

export default app;
