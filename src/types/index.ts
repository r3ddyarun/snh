import { TreeNode as PrismaTreeNode } from '@prisma/client';

export type TreeNode = PrismaTreeNode & {
  children?: TreeNode[];
  parent?: TreeNode | null;
  categories?: any[];
};

export interface CreateNodeRequest {
  label: string;
  parentId?: number | null;
}

export interface CreateNodeResponse {
  id: number;
  label: string;
  parentId?: number | null;
  createdAt: Date;
}

export interface DatabaseNode {
  id: number;
  label: string;
  parent_id: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface TreeQueryParams extends PaginationParams {
  parentId?: number | null;
  search?: string;
}
