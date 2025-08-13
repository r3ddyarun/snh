import treeService from '../src/services/treeService';
import db from '../src/database/connection';

// Mock the database connection
jest.mock('../src/database/connection');

describe('TreeService', () => {
  let mockDb: any;

  beforeEach(() => {
    mockDb = {
      query: jest.fn(),
      transaction: jest.fn()
    };
    (db as any).query = mockDb.query;
    (db as any).transaction = mockDb.transaction;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllTrees', () => {
    it('should return empty array when no trees exist', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await treeService.getAllTrees();

      expect(result).toEqual([]);
      expect(mockDb.query).toHaveBeenCalledWith(
        'SELECT * FROM trees ORDER BY parent_id NULLS FIRST, created_at ASC'
      );
    });

    it('should return hierarchical tree structure', async () => {
      const mockRows = [
        { id: 1, label: 'root', parent_id: null, created_at: new Date(), updated_at: new Date() },
        { id: 2, label: 'child1', parent_id: 1, created_at: new Date(), updated_at: new Date() },
        { id: 3, label: 'child2', parent_id: 1, created_at: new Date(), updated_at: new Date() }
      ];

      mockDb.query.mockResolvedValue({ rows: mockRows });

      const result = await treeService.getAllTrees();

      expect(result).toHaveLength(1);
      expect(result[0].label).toBe('root');
      expect(result[0].children).toHaveLength(2);
      expect(result[0].children[0].label).toBe('child1');
      expect(result[0].children[1].label).toBe('child2');
    });
  });

  describe('createNode', () => {
    it('should create a node without parent', async () => {
      const newNodeData = { label: 'test', parentId: undefined };
      const mockResult = {
        id: 1,
        label: 'test',
        parent_id: null,
        created_at: new Date()
      };

      mockDb.query.mockResolvedValue({ rows: [mockResult] });

      const result = await treeService.createNode(newNodeData);

      expect(result.label).toBe('test');
      expect(result.parentId).toBeNull();
      expect(mockDb.query).toHaveBeenCalledWith(
        'INSERT INTO trees (label, parent_id) VALUES ($1, $2) RETURNING id, label, parent_id, created_at',
        ['test', undefined]
      );
    });

    it('should create a node with parent', async () => {
      const newNodeData = { label: 'child', parentId: 1 };
      const mockResult = {
        id: 2,
        label: 'child',
        parent_id: 1,
        created_at: new Date()
      };

      mockDb.query.mockResolvedValue({ rows: [mockResult] });
      mockDb.query.mockResolvedValueOnce({ rows: [{ exists: true }] }); // parent exists check

      const result = await treeService.createNode(newNodeData);

      expect(result.label).toBe('child');
      expect(result.parentId).toBe(1);
    });

    it('should throw error when parent does not exist', async () => {
      const newNodeData = { label: 'child', parentId: 999 };
      
      mockDb.query.mockResolvedValue({ rows: [{ exists: false }] });

      await expect(treeService.createNode(newNodeData)).rejects.toThrow('Parent node does not exist');
    });
  });

  describe('getNodeById', () => {
    it('should return node when it exists', async () => {
      const mockNode = {
        id: 1,
        label: 'test',
        parent_id: null,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockDb.query.mockResolvedValue({ rows: [mockNode] });

      const result = await treeService.getNodeById(1);

      expect(result).toBeDefined();
      expect(result?.label).toBe('test');
    });

    it('should return null when node does not exist', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await treeService.getNodeById(999);

      expect(result).toBeNull();
    });
  });

  describe('nodeExists', () => {
    it('should return true when node exists', async () => {
      mockDb.query.mockResolvedValue({ rows: [{ exists: true }] });

      const result = await treeService.nodeExists(1);

      expect(result).toBe(true);
    });

    it('should return false when node does not exist', async () => {
      mockDb.query.mockResolvedValue({ rows: [{ exists: false }] });

      const result = await treeService.nodeExists(999);

      expect(result).toBe(false);
    });
  });

  describe('deleteNode', () => {
    it('should delete existing node', async () => {
      mockDb.query.mockResolvedValue({ rows: [{ id: 1 }] });

      await treeService.deleteNode(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM trees WHERE id = $1 RETURNING id',
        [1]
      );
    });

    it('should throw error when node does not exist', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      await expect(treeService.deleteNode(999)).rejects.toThrow('Node not found');
    });
  });

  describe('updateNode', () => {
    it('should update node label', async () => {
      const mockUpdatedNode = {
        id: 1,
        label: 'updated',
        parent_id: null,
        created_at: new Date(),
        updated_at: new Date()
      };

      mockDb.query.mockResolvedValue({ rows: [mockUpdatedNode] });

      const result = await treeService.updateNode(1, 'updated');

      expect(result.label).toBe('updated');
      expect(mockDb.query).toHaveBeenCalledWith(
        'UPDATE trees SET label = $1 WHERE id = $2 RETURNING *',
        ['updated', 1]
      );
    });

    it('should throw error when updating non-existent node', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      await expect(treeService.updateNode(999, 'updated')).rejects.toThrow('Node not found');
    });
  });
});
