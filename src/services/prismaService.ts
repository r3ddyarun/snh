import { Prisma, PrismaClient, TreeNode } from '@prisma/client';
import logger from '../utils/logger';

// Extend PrismaClient to include custom methods
class ExtendedPrismaClient extends PrismaClient {
  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
        { emit: 'event', level: 'error' },
      ],
    });

    // Log queries in development
    if (process.env['NODE_ENV'] === 'development') {
      this.$on('query' as any, (e: any) => {
        logger.debug('Prisma Query:', {
          query: e.query,
          params: e.params,
          duration: e.duration,
        });
      });
    }

    this.$on('info' as any, (e: any) => {
      logger.info('Prisma Info:', e.message);
    });

    this.$on('warn' as any, (e: any) => {
      logger.warn('Prisma Warning:', e.message);
    });

    this.$on('error' as any, (e: any) => {
      logger.error('Prisma Error:', e.message);
    });
  }
}

class PrismaService {
  private static instance: PrismaService;
  private prisma: ExtendedPrismaClient;

  private constructor() {
    this.prisma = new ExtendedPrismaClient();
  }

  static getInstance(): PrismaService {
    if (!PrismaService.instance) {
      PrismaService.instance = new PrismaService();
    }
    return PrismaService.instance;
  }

  getClient(): ExtendedPrismaClient {
    return this.prisma;
  }

  async connect(): Promise<void> {
    try {
      await this.prisma.$connect();
      logger.info('Prisma connected successfully');
    } catch (error) {
      logger.error('Prisma connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.prisma.$disconnect();
      logger.info('Prisma disconnected successfully');
    } catch (error) {
      logger.error('Prisma disconnection failed:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  // Tree-specific operations
  async createTreeNode(data: Prisma.TreeNodeCreateInput): Promise<TreeNode> {
    try {
      const node = await this.prisma.treeNode.create({
        data,
        include: {
          parent: true,
          children: true,
          categories: true,
        },
      });

      logger.info(`Created tree node: ${node.label} (ID: ${node.id})`);
      return node;
    } catch (error) {
      logger.error('Error creating tree node:', error);
      throw error;
    }
  }

  async findTreeNodeById(id: number): Promise<TreeNode | null> {
    try {
      return await this.prisma.treeNode.findUnique({
        where: { id },
        include: {
          parent: true,
          children: true,
          categories: true,
        },
      });
    } catch (error) {
      logger.error(`Error finding tree node ${id}:`, error);
      throw error;
    }
  }

  async findTreeNodes(where?: Prisma.TreeNodeWhereInput): Promise<TreeNode[]> {
    try {
      return await this.prisma.treeNode.findMany({
        where: where || {},
        include: {
          parent: true,
          children: true,
          categories: true,
        },
        orderBy: [{ parentId: 'asc' }, { createdAt: 'asc' }],
      });
    } catch (error) {
      logger.error('Error finding tree nodes:', error);
      throw error;
    }
  }

  async findRootNodes(): Promise<TreeNode[]> {
    try {
      return await this.prisma.treeNode.findMany({
        where: { parentId: null },
        include: {
          children: {
            include: {
              children: true,
            },
          },
          categories: true,
        },
        orderBy: { createdAt: 'asc' },
      });
    } catch (error) {
      logger.error('Error finding root nodes:', error);
      throw error;
    }
  }

  async findSubtree(rootId: number): Promise<TreeNode | null> {
    try {
      return await this.prisma.treeNode.findUnique({
        where: { id: rootId },
        include: {
          children: {
            include: {
              children: {
                include: {
                  children: true,
                },
              },
            },
          },
          categories: true,
        },
      });
    } catch (error) {
      logger.error(`Error finding subtree for node ${rootId}:`, error);
      throw error;
    }
  }

  async updateTreeNode(id: number, data: Prisma.TreeNodeUpdateInput): Promise<TreeNode> {
    try {
      const node = await this.prisma.treeNode.update({
        where: { id },
        data,
        include: {
          parent: true,
          children: true,
          categories: true,
        },
      });

      logger.info(`Updated tree node: ${id} with label: ${node.label}`);
      return node;
    } catch (error) {
      logger.error(`Error updating tree node ${id}:`, error);
      throw error;
    }
  }

  async deleteTreeNode(id: number): Promise<boolean> {
    try {
      // First, get the node and count its descendants for logging
      const node = await this.prisma.treeNode.findUnique({
        where: { id },
        include: {
          children: {
            select: { id: true, label: true },
          },
        },
      });

      if (!node) {
        logger.warn(`Attempted to delete non-existent tree node: ${id}`);
        return false;
      }

      // Count total descendants recursively
      const descendantCount = await this.countDescendants(id);

      // Delete the node (Prisma will cascade delete all descendants due to onDelete: Cascade)
      await this.prisma.treeNode.delete({
        where: { id },
      });

      logger.info(`Deleted tree node: ${id} (${node.label}) with ${descendantCount} descendants`);
      return true;
    } catch (error) {
      logger.error(`Error deleting tree node ${id}:`, error);
      throw error;
    }
  }

  // Helper method to count descendants
  private async countDescendants(nodeId: number): Promise<number> {
    try {
      const result = await this.prisma.$queryRaw<[{ count: bigint }]>`
        WITH RECURSIVE descendants AS (
          SELECT id, 0 as level
          FROM trees
          WHERE id = ${nodeId}

          UNION ALL

          SELECT t.id, d.level + 1
          FROM trees t
          INNER JOIN descendants d ON t.parent_id = d.id
        )
        SELECT COUNT(*) - 1 as count FROM descendants
      `;

      return Number(result[0]?.count || 0);
    } catch (error) {
      logger.error(`Error counting descendants for node ${nodeId}:`, error);
      return 0;
    }
  }

  // Method to get all descendants with their details
  async getAllDescendants(nodeId: number): Promise<TreeNode[]> {
    try {
      const result = await this.prisma.$queryRaw<TreeNode[]>`
        WITH RECURSIVE descendants AS (
          SELECT id, label, parent_id, created_at, updated_at
          FROM trees
          WHERE id = ${nodeId}

          UNION ALL

          SELECT t.id, t.label, t.parent_id, t.created_at, t.updated_at
          FROM trees t
          INNER JOIN descendants d ON t.parent_id = d.id
        )
        SELECT * FROM descendants WHERE id != ${nodeId}
        ORDER BY created_at ASC
      `;

      return result;
    } catch (error) {
      logger.error(`Error getting all descendants for node ${nodeId}:`, error);
      return [];
    }
  }

  async countTreeNodes(where?: Prisma.TreeNodeWhereInput): Promise<number> {
    try {
      return await this.prisma.treeNode.count({ where: where || {} });
    } catch (error) {
      logger.error('Error counting tree nodes:', error);
      throw error;
    }
  }

  async nodeExists(id: number): Promise<boolean> {
    try {
      const count = await this.prisma.treeNode.count({
        where: { id },
      });
      return count > 0;
    } catch (error) {
      logger.error(`Error checking if node ${id} exists:`, error);
      throw error;
    }
  }

  // Advanced tree operations
  async getTreeDepth(nodeId: number): Promise<number> {
    try {
      const result = await this.prisma.$queryRaw<[{ depth: bigint }]>`
        WITH RECURSIVE tree_depth AS (
          SELECT id, parent_id, 0 as depth
          FROM trees
          WHERE id = ${nodeId}

          UNION ALL

          SELECT t.id, t.parent_id, td.depth + 1
          FROM trees t
          INNER JOIN tree_depth td ON t.parent_id = td.id
        )
        SELECT MAX(depth) as depth FROM tree_depth
      `;

      return Number(result[0]?.depth || 0);
    } catch (error) {
      logger.error(`Error getting tree depth for node ${nodeId}:`, error);
      throw error;
    }
  }

  async getAncestors(nodeId: number): Promise<TreeNode[]> {
    try {
      const result = await this.prisma.$queryRaw<TreeNode[]>`
        WITH RECURSIVE ancestors AS (
          SELECT id, label, parent_id, created_at, updated_at
          FROM trees
          WHERE id = ${nodeId}

          UNION ALL

          SELECT t.id, t.label, t.parent_id, t.created_at, t.updated_at
          FROM trees t
          INNER JOIN ancestors a ON t.id = a.parent_id
        )
        SELECT * FROM ancestors WHERE id != ${nodeId}
        ORDER BY created_at ASC
      `;

      return result;
    } catch (error) {
      logger.error(`Error getting ancestors for node ${nodeId}:`, error);
      throw error;
    }
  }

  async getDescendants(nodeId: number): Promise<TreeNode[]> {
    try {
      const result = await this.prisma.$queryRaw<TreeNode[]>`
        WITH RECURSIVE descendants AS (
          SELECT id, label, parent_id, created_at, updated_at
          FROM trees
          WHERE id = ${nodeId}

          UNION ALL

          SELECT t.id, t.label, t.parent_id, t.created_at, t.updated_at
          FROM trees t
          INNER JOIN descendants d ON t.parent_id = d.id
        )
        SELECT * FROM descendants WHERE id != ${nodeId}
        ORDER BY created_at ASC
      `;

      return result;
    } catch (error) {
      logger.error(`Error getting descendants for node ${nodeId}:`, error);
      throw error;
    }
  }

  // Transaction support
  async transaction<T>(callback: (prisma: any) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(callback);
  }

  // Cleanup method for testing
  async cleanup(): Promise<void> {
    try {
      await this.prisma.treeNode.deleteMany();
      await this.prisma.category.deleteMany();
      await this.prisma.user.deleteMany();
      logger.info('Database cleaned up successfully');
    } catch (error) {
      logger.error('Error cleaning up database:', error);
      throw error;
    }
  }
}

export default PrismaService;
export { ExtendedPrismaClient };
