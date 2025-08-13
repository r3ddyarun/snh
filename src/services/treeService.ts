import db from '../database/connection';
import { TreeNode, CreateNodeRequest, CreateNodeResponse, DatabaseNode } from '../types';
import logger from '../utils/logger';

class TreeService {
  /**
   * Convert database node to tree node format
   */
  private mapDatabaseNodeToTreeNode(dbNode: DatabaseNode): TreeNode {
    return {
      id: dbNode.id,
      label: dbNode.label,
      parentId: dbNode.parent_id,
      children: [],
      createdAt: dbNode.created_at,
      updatedAt: dbNode.updated_at
    };
  }

  /**
   * Build hierarchical tree structure from flat database nodes
   */
  private buildTreeStructure(nodes: DatabaseNode[]): TreeNode[] {
    const nodeMap = new Map<number, TreeNode>();
    const roots: TreeNode[] = [];

    // First pass: create all nodes
    nodes.forEach(dbNode => {
      const node = this.mapDatabaseNodeToTreeNode(dbNode);
      nodeMap.set(node.id, node);
    });

    // Second pass: build parent-child relationships
    nodes.forEach(dbNode => {
      const node = nodeMap.get(dbNode.id)!;
      
      if (dbNode.parent_id === null) {
        roots.push(node);
      } else {
        const parent = nodeMap.get(dbNode.parent_id);
        if (parent) {
          parent.children.push(node);
        }
      }
    });

    return roots;
  }

  /**
   * Get all trees in hierarchical structure
   */
  async getAllTrees(): Promise<TreeNode[]> {
    try {
      const result = await db.query(
        'SELECT * FROM trees ORDER BY parent_id NULLS FIRST, created_at ASC'
      );

      if (result.rows.length === 0) {
        return [];
      }

      return this.buildTreeStructure(result.rows);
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
      const result = await db.query(
        'SELECT * FROM trees WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapDatabaseNodeToTreeNode(result.rows[0]);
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
      const result = await db.query(
        'SELECT EXISTS(SELECT 1 FROM trees WHERE id = $1)',
        [id]
      );
      return result.rows[0].exists;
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

      const result = await db.query(
        'INSERT INTO trees (label, parent_id) VALUES ($1, $2) RETURNING id, label, parent_id, created_at',
        [data.label, data.parentId]
      );

      const newNode = result.rows[0];
      
      logger.info(`Created new tree node: ${newNode.label} (ID: ${newNode.id})`);

      return {
        id: newNode.id,
        label: newNode.label,
        parentId: newNode.parent_id,
        createdAt: newNode.created_at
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
      // Get all descendants using recursive CTE
      const result = await db.query(`
        WITH RECURSIVE tree_nodes AS (
          SELECT id, label, parent_id, created_at, updated_at, 0 as level
          FROM trees
          WHERE id = $1
          
          UNION ALL
          
          SELECT t.id, t.label, t.parent_id, t.created_at, t.updated_at, tn.level + 1
          FROM trees t
          INNER JOIN tree_nodes tn ON t.parent_id = tn.id
        )
        SELECT * FROM tree_nodes ORDER BY level, created_at
      `, [rootId]);

      if (result.rows.length === 0) {
        return null;
      }

      const nodes = result.rows.map(row => ({
        id: row.id,
        label: row.label,
        parent_id: row.parent_id,
        created_at: row.created_at,
        updated_at: row.updated_at
      }));

      const subtrees = this.buildTreeStructure(nodes);
      return subtrees[0] || null;
    } catch (error) {
      logger.error(`Error fetching subtree for node ${rootId}:`, error);
      throw new Error('Failed to fetch subtree');
    }
  }

  /**
   * Delete a node and all its descendants
   */
  async deleteNode(id: number): Promise<void> {
    try {
      const result = await db.query(
        'DELETE FROM trees WHERE id = $1 RETURNING id',
        [id]
      );

      if (result.rows.length === 0) {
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
      const result = await db.query(
        'UPDATE trees SET label = $1 WHERE id = $2 RETURNING *',
        [label, id]
      );

      if (result.rows.length === 0) {
        throw new Error('Node not found');
      }

      logger.info(`Updated tree node: ${id} with label: ${label}`);

      return this.mapDatabaseNodeToTreeNode(result.rows[0]);
    } catch (error) {
      logger.error(`Error updating node ${id}:`, error);
      throw error;
    }
  }
}

export default new TreeService();
