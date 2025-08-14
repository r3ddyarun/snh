import { Router } from 'express';
import treeController from '../controllers/treeController';
import { validate, validateCreateNode } from '../middleware/validation';

const router = Router();

// GET /api/tree - Get all trees
router.get('/', treeController.getAllTrees);

// POST /api/tree - Create new node
router.post('/', validateCreateNode, validate, treeController.createNode);

// GET /api/tree/health - Health check
router.get('/health', treeController.healthCheck);

// GET /api/tree/:id - Get specific node
router.get('/:id', treeController.getNodeById);

// GET /api/tree/:id/subtree - Get subtree
router.get('/:id/subtree', treeController.getSubtree);

// GET /api/tree/:id/descendants - Get all descendants
router.get('/:id/descendants', treeController.getDescendants);

// PUT /api/tree/:id - Update node
router.put('/:id', treeController.updateNode);

// DELETE /api/tree/:id - Delete node
router.delete('/:id', treeController.deleteNode);

export default router;
