import axios from 'axios';
import { TreeNode, CreateNodeRequest, CreateNodeResponse, ApiResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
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
  deleteNode: async (id: number): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/tree/${id}`);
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
