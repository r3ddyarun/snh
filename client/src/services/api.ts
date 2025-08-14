import axios from 'axios';
import { ApiResponse, CreateNodeRequest, CreateNodeResponse, TreeNode } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor for logging
api.interceptors.request.use(
  config => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  error => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const treeApi = {
  // Get all trees
  getAllTrees: async (): Promise<TreeNode[]> => {
    const response = await api.get<ApiResponse<TreeNode[]>>('/tree');
    return response.data.data || [];
  },

  // Create a new node
  createNode: async (data: CreateNodeRequest): Promise<CreateNodeResponse> => {
    const response = await api.post<ApiResponse<CreateNodeResponse>>('/tree', data);
    return response.data.data!;
  },

  // Get a specific node
  getNodeById: async (id: number): Promise<TreeNode> => {
    const response = await api.get<ApiResponse<TreeNode>>(`/tree/${id}`);
    return response.data.data!;
  },

  // Get subtree
  getSubtree: async (id: number): Promise<TreeNode> => {
    const response = await api.get<ApiResponse<TreeNode>>(`/tree/${id}/subtree`);
    return response.data.data!;
  },

  // Update a node
  updateNode: async (id: number, label: string): Promise<TreeNode> => {
    const response = await api.put<ApiResponse<TreeNode>>(`/tree/${id}`, { label });
    return response.data.data!;
  },

  // Delete a node
  deleteNode: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/tree/${id}`);
    return response.data;
  },

  // Delete a node and all its descendants
  deleteNodeWithDescendants: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/tree/${id}`);
    return response.data;
  },

  // Check if node can be safely deleted (has no children)
  canDeleteNode: async (
    id: number
  ): Promise<ApiResponse<{ canDelete: boolean; descendantCount: number }>> => {
    try {
      const node = await treeApi.getNodeById(id);
      const descendantCount = node.children ? node.children.length : 0;
      const canDelete = descendantCount === 0;

      return {
        success: true,
        data: { canDelete, descendantCount },
        message: canDelete
          ? 'Node can be safely deleted'
          : `Node has ${descendantCount} descendants`,
      };
    } catch (error) {
      return {
        success: false,
        data: { canDelete: false, descendantCount: 0 },
        error: 'Failed to check node deletion status',
      };
    }
  },

  // Get all descendants of a node
  getDescendants: async (id: number): Promise<TreeNode[]> => {
    try {
      const response = await api.get<ApiResponse<TreeNode[]>>(`/tree/${id}/descendants`);
      return response.data.data || [];
    } catch {
      return [];
    }
  },

  // Health check
  healthCheck: async (): Promise<boolean> => {
    try {
      const response = await api.get<ApiResponse<null>>('/tree/health');
      return response.data.success;
    } catch {
      return false;
    }
  },
};

export default api;
