import { CreateNodeRequest, CreateNodeResponse, TreeNode } from '../types';
import logger from '../utils/logger';
import PrismaService from './prismaService';

class TreeService {
  private prismaService: PrismaService;

  constructor() {
    this.prismaService = PrismaService.getInstance();
  }

  /**
   * Get all trees in hierarchical structure
   */
  async getAllTrees(): Promise<TreeNode[]> {
    try {
      return await this.prismaService.findRootNodes();
    } catch (error) {
      logger.error('Error fetching all trees:', error);
      throw new Error('Failed to fetch trees');
    }
  }

  /**
   * Get a specific tree node by ID
   */
  async getNodeById(id: number): Promise<TreeNode | null> {
    try {
      return await this.prismaService.findTreeNodeById(id);
    } catch (error) {
      logger.error(`Error fetching node ${id}:`, error);
      throw new Error('Failed to fetch node');
    }
  }

  /**
   * Check if a node exists
   */
  async nodeExists(id: number): Promise<boolean> {
    try {
      return await this.prismaService.nodeExists(id);
    } catch (error) {
      logger.error(`Error checking if node ${id} exists:`, error);
      throw new Error('Failed to check node existence');
    }
  }

  /**
   * Create a new tree node
   */
  async createNode(data: CreateNodeRequest): Promise<CreateNodeResponse> {
    try {
      // Validate parent exists if specified
      if (data.parentId) {
        const parentExists = await this.nodeExists(data.parentId);
        if (!parentExists) {
          throw new Error('Parent node does not exist');
        }
      }

      const newNode = await this.prismaService.createTreeNode({
        label: data.label,
        ...(data.parentId && { parent: { connect: { id: data.parentId } } }),
      });

      logger.info(`Created new tree node: ${newNode.label} (ID: ${newNode.id})`);

      return {
        id: newNode.id,
        label: newNode.label,
        parentId: newNode.parentId,
        createdAt: newNode.createdAt,
      };
    } catch (error) {
      logger.error('Error creating tree node:', error);
      throw error;
    }
  }

  /**
   * Get subtree starting from a specific node
   */
  async getSubtree(rootId: number): Promise<TreeNode | null> {
    try {
      return await this.prismaService.findSubtree(rootId);
    } catch (error) {
      logger.error(`Error fetching subtree for node ${rootId}:`, error);
      throw new Error('Failed to fetch subtree');
    }
  }

  /**
   * Get all descendants of a specific node
   */
  async getDescendants(nodeId: number): Promise<TreeNode[]> {
    try {
      return await this.prismaService.getAllDescendants(nodeId);
    } catch (error) {
      logger.error(`Error fetching descendants for node ${nodeId}:`, error);
      throw new Error('Failed to fetch descendants');
    }
  }

  /**
   * Delete a node and all its descendants
   */
  async deleteNode(id: number): Promise<void> {
    try {
      const deleted = await this.prismaService.deleteTreeNode(id);
      if (!deleted) {
        throw new Error('Node not found');
      }
      logger.info(`Deleted tree node: ${id}`);
    } catch (error) {
      logger.error(`Error deleting node ${id}:`, error);
      throw error;
    }
  }

  /**
   * Update a node's label
   */
  async updateNode(id: number, label: string): Promise<TreeNode> {
    try {
      const updatedNode = await this.prismaService.updateTreeNode(id, { label });
      logger.info(`Updated tree node: ${id} with label: ${label}`);
      return updatedNode;
    } catch (error) {
      logger.error(`Error updating node ${id}:`, error);
      throw error;
    }
  }
}

export default new TreeService();
