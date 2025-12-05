import arcjet, { slidingWindow } from '@arcjet/node';
import logger from '#config/logger.js';

// Security middleware for Arcjet rate limiting and bot/shield protection
const securityMiddleware = async (req, res, next) => {
  try {
    const role = req.user ? req.user.role : 'guest';
    let limit;
    switch (role) {
      case 'admin':
        limit = 20;
        break;
      case 'user':
        limit = 10;
        break;
      case 'guest':
      default:
        limit = 5;
        break;
    }

    // Debug: log incoming request details
    console.debug('[securityMiddleware] Incoming request:', {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      role,
      limit,
      arcjetKeyPresent: !!process.env.ARCJET_KEY,
    });

    const client = arcjet({
      key: process.env.ARCJET_KEY,
      rules: [
        slidingWindow({
          mode: 'LIVE',
          interval: '1m',
          max: limit,
          name: `${role}_rate_limit`,
        }),
      ],
    });

    let decision;
    try {
      decision = await client.protect(req);
      // Debug: log Arcjet decision object
      console.debug('[securityMiddleware] Arcjet decision:', decision);
    } catch (arcjetError) {
      console.error('[securityMiddleware] Arcjet SDK error:', arcjetError);
      throw arcjetError;
    }

    if (
      decision.isDenied &&
      decision.isDenied() &&
      decision.reason &&
      decision.reason.isBot &&
      decision.reason.isBot()
    ) {
      logger.warn('Request blocked as bot', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
      });
      return res
        .status(403)
        .json({ error: 'Forbidden', message: 'Access denied.' });
    }

    if (
      decision.isDenied &&
      decision.isDenied() &&
      decision.reason &&
      decision.reason.isShield &&
      decision.reason.isShield()
    ) {
      logger.warn('Shield Blocked request', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
      });
      return res
        .status(403)
        .json({ error: 'Forbidden', message: 'Access denied.' });
    }

    if (
      decision.isDenied &&
      decision.isDenied() &&
      decision.reason &&
      decision.reason.isRateLimit &&
      decision.reason.isRateLimit()
    ) {
      logger.warn('Rate Limit Exceeded', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
      });
      return res
        .status(403)
        .json({ error: 'Forbidden', message: 'Access denied.' });
    }

    return next();
  } catch (error) {
    // Debug: log full error and request context
    console.error('[securityMiddleware] Arcjet Evaluation Error:', error);
    console.error('[securityMiddleware] Request context:', {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      role: req.user ? req.user.role : 'guest',
      arcjetKeyPresent: !!process.env.ARCJET_KEY,
    });
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Something went wrong during security evaluation.',
      debug: error && error.message ? error.message : error,
    });
  }
};

export default securityMiddleware;
