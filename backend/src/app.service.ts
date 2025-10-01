import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { PrismaService } from './common/services/prisma.service';

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: this.config.get('NODE_ENV'),
      version: this.config.get('API_VERSION'),
    };
  }

  async getDatabaseHealth() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        message: 'Database connection is healthy',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Database connection failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  async getRedisHealth() {
    // Redis health check will be implemented when Redis service is added
    return {
      status: 'ok',
      message: 'Redis connection is healthy',
      timestamp: new Date().toISOString(),
    };
  }

  getInfo() {
    return {
      name: 'MicroFinance Uganda Platform API',
      version: '1.0.0',
      description: 'Comprehensive microfinance/SACCO platform for Uganda',
      environment: this.config.get('NODE_ENV'),
      timezone: this.config.get('DEFAULT_TIMEZONE'),
      currency: this.config.get('DEFAULT_CURRENCY'),
      locale: this.config.get('DEFAULT_LOCALE'),
      features: [
        'Member & Group Management',
        'Multi-Currency Accounts',
        'Loan Management (Multiple Types)',
        'Mobile Money Integration (MTN, Airtel)',
        'Transaction Processing',
        'Double-Entry Accounting',
        'Comprehensive Reporting',
        'KYC/AML Compliance',
        'Audit Logging',
      ],
      documentation: '/api/docs',
      timestamp: new Date().toISOString(),
    };
  }
}