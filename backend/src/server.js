import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/database.js';
import { initCloudinary } from './config/cloudinary.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

// Validate Cloudinary credentials on startup
initCloudinary();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Parse one or more CLIENT_URL origins (supports `,`, `||`, or whitespace) and strip trailing slashes
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(/[\s,]+|\|\|/)
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow same-origin / no-origin requests (mobile apps, curl, health checks)
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      // Reflect the request's exact Origin so it always matches what the browser sent
      return callback(null, true);
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api', routes);

// Root status & favicon handlers (prevents 404 noise from browser/health checks)
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FATCOOK Backend API is running',
    health: '/api/health',
  });
});

app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   ███████╗███████╗██████╗ ██╗   ██╗███████╗███████╗███████╗║
║   ██╔════╝██╔════╝██╔══██╗██║   ██║██╔════╝██╔════╝██╔════╝║
║   ███████╗█████╗  ██████╔╝██║   ██║███████╗█████╗  ███████╗║
║   ╚════██║██╔══╝  ██╔══██╗██║   ██║╚════██║██╔══╝  ╚════██║║
║   ███████║███████╗██║  ██║╚██████╔╝███████║███████╗███████║║
║   ╚══════╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚══════╝╚══════╝║
║                                                              ║
║   FATCOOK Backend Server                                     ║
║   Pure Vegetarian Multi-Cuisine Restaurant                   ║
║                                                              ║
╠══════════════════════════════════════════════════════════════╣
║  Server running on port ${PORT}                                ║
║  Environment: ${process.env.NODE_ENV || 'development'}                        ║
║  API Base URL: http://localhost:${PORT}/api                    ║
║  Health Check: http://localhost:${PORT}/api/health             ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});

export default app;