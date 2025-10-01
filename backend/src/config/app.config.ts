import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiVersion: process.env.API_VERSION || 'v1',
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  
  // Ugandan-specific configuration
  defaultCurrency: process.env.DEFAULT_CURRENCY || 'UGX',
  defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Africa/Kampala',
  defaultLocale: process.env.DEFAULT_LOCALE || 'en-UG',
  
  // Business hours (East Africa Time)
  businessHours: {
    start: process.env.BUSINESS_HOURS_START || '08:00',
    end: process.env.BUSINESS_HOURS_END || '17:00',
    days: (process.env.BUSINESS_DAYS || 'Monday,Tuesday,Wednesday,Thursday,Friday').split(','),
  },
  
  // CORS
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  
  // Rate limiting
  rateLimit: {
    window: process.env.RATE_LIMIT_WINDOW || '15m',
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '5', 10),
  },
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'debug',
  logFormat: process.env.LOG_FORMAT || 'json',
}));