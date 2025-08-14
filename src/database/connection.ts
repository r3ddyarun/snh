import PrismaService from '../services/prismaService';
import logger from '../utils/logger';

class DatabaseConnection {
  private prismaService: PrismaService;

  constructor() {
    this.prismaService = PrismaService.getInstance();
  }

  async connect(): Promise<void> {
    try {
      await this.prismaService.connect();
      logger.info('Database connected successfully via Prisma');
    } catch (error) {
      logger.error('Database connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.prismaService.disconnect();
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Database disconnection failed:', error);
      throw error;
    }
  }

  getPool(): any {
    // Return Prisma client for backward compatibility
    return this.prismaService.getClient();
  }

  async query(text: string, params?: any[]): Promise<any> {
    // Use Prisma's raw query capability
    try {
      const result = await this.prismaService
        .getClient()
        ['$queryRawUnsafe'](text, ...(params || []));
      return {
        rows: Array.isArray(result) ? result : [result],
        rowCount: Array.isArray(result) ? result.length : 1,
      };
    } catch (error) {
      logger.error('Query error:', { text, error });
      throw error;
    }
  }

  async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    // Use Prisma's transaction capability
    return this.prismaService.transaction(callback);
  }

  async healthCheck(): Promise<boolean> {
    return this.prismaService.healthCheck();
  }
}

export const db = new DatabaseConnection();
export default db;
