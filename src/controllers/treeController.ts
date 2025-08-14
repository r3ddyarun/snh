import { NextFunction, Request, Response } from 'express';
import treeService from '../services/treeService';
import { ApiResponse, CreateNodeRequest } from '../types';

class TreeController {
  /**
   * GET /api/tree - Get all trees in hierarchical structure
   */
  async getAllTrees(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const trees = await treeService.getAllTrees();

      const response: ApiResponse<typeof trees> = {
        success: true,
        data: trees,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/tree - Create a new tree node
   */
  async createNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { label, parentId }: CreateNodeRequest = req.body;

      if (!label || typeof label !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Label is required and must be a string',
        });
        return;
      }

      const newNode = await treeService.createNode({
        label,
        parentId: parentId ?? null,
      });

      const response: ApiResponse<typeof newNode> = {
        success: true,
        data: newNode,
        message: 'Node created successfully',
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tree/:id - Get a specific tree node
   */
  async getNodeById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params['id'] || '', 10);

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid node ID',
        });
        return;
      }

      const node = await treeService.getNodeById(id);

      if (!node) {
        res.status(404).json({
          success: false,
          error: 'Node not found',
        });
        return;
      }

      const response: ApiResponse<typeof node> = {
        success: true,
        data: node,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tree/:id/subtree - Get subtree starting from a specific node
   */
  async getSubtree(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params['id'] || '', 10);

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid node ID',
        });
        return;
      }

      const subtree = await treeService.getSubtree(id);

      if (!subtree) {
        res.status(404).json({
          success: false,
          error: 'Node not found',
        });
        return;
      }

      const response: ApiResponse<typeof subtree> = {
        success: true,
        data: subtree,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tree/:id/descendants - Get all descendants of a specific node
   */
  async getDescendants(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params['id'] || '', 10);

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid node ID',
        });
        return;
      }

      const descendants = await treeService.getDescendants(id);

      const response: ApiResponse<typeof descendants> = {
        success: true,
        data: descendants,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/tree/:id - Update a tree node
   */
  async updateNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params['id'] || '', 10);
      const { label } = req.body;

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid node ID',
        });
        return;
      }

      if (!label || typeof label !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Label is required and must be a string',
        });
        return;
      }

      const updatedNode = await treeService.updateNode(id, label);

      const response: ApiResponse<typeof updatedNode> = {
        success: true,
        data: updatedNode,
        message: 'Node updated successfully',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/tree/:id - Delete a tree node and all descendants
   */
  async deleteNode(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params['id'] || '', 10);

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid node ID',
        });
        return;
      }

      await treeService.deleteNode(id);
      const response: ApiResponse<null> = {
        success: true,
        message: 'Node deleted successfully',
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tree/health - Health check endpoint
   */
  async healthCheck(req: Request, res: Response): Promise<void> {
    try {
      // Simple database connectivity test
      await treeService.getAllTrees();

      res.json({
        success: true,
        message: 'Tree API is healthy',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        success: false,
        error: 'Service unavailable',
        timestamp: new Date().toISOString(),
      });
    }
  }
}

export default new TreeController();
